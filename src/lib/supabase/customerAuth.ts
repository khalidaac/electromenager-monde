import type { User } from "@supabase/supabase-js";
import type { CustomerAddress, CustomerProfile } from "@/types/customer";
import type { TrackedOrderView } from "@/data/orderTracking";
import { DEFAULT_WILAYA, WILAYAS_ALGERIE } from "@/data/wilayas";
import { convertDAToEUR } from "@/data/currency";
import { getPaymentMethodLabel } from "@/data/currency";
import {
  getSupabaseAdminClient,
  getSupabaseAnonClient,
  getSupabaseUserClient,
} from "./server";
import { isSchemaMissingError, normalizeAlgerianPhone } from "./adminDb";
import { rowToOrder, rowToOrderStatusHistory } from "./mappers";
import { isValidCustomerPhoneInput } from "@/lib/validation/phone";
export { isValidCustomerPhoneInput };

export interface VerifiedCustomerSession {
  user: User;
  accessToken: string;
}

export function extractBearerToken(request: Request): string | null {
  const authHeader =
    request.headers.get("authorization") ?? request.headers.get("Authorization");
  if (!authHeader) return null;
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  return match?.[1]?.trim() || null;
}

/**
 * Vérifie cryptographiquement le jeton Supabase Auth côté serveur.
 * Ne fait jamais confiance à un user_id fourni dans le corps de requête.
 */
export async function verifyCustomerFromRequest(
  request: Request
): Promise<VerifiedCustomerSession | null> {
  const accessToken = extractBearerToken(request);
  if (!accessToken) return null;

  const anon = getSupabaseAnonClient();
  if (!anon) return null;

  const { data, error } = await anon.auth.getUser(accessToken);
  if (error || !data?.user) return null;

  return {
    user: data.user,
    accessToken,
  };
}

export function isValidWilayaInput(wilaya: string): boolean {
  const trimmed = wilaya.trim();
  if (trimmed.length < 2) return false;
  return WILAYAS_ALGERIE.some(
    (w) =>
      w.toLowerCase() === trimmed.toLowerCase() ||
      w.toLowerCase().includes(trimmed.toLowerCase()) ||
      trimmed.toLowerCase().includes(w.toLowerCase().split(" - ")[1] ?? "")
  );
}

function buildFallbackProfileFromUser(user: User): CustomerProfile {
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const rawName = String(meta.full_name ?? meta.name ?? "").trim();
  const email = String(user.email ?? "").trim();

  return {
    userId: user.id,
    customerId: meta.customer_id ? String(meta.customer_id) : null,
    fullName: rawName || (email ? email.split("@")[0] : "Client"),
    phone: String(meta.phone ?? "").trim(),
    email,
    wilaya: String(meta.wilaya ?? DEFAULT_WILAYA).trim() || DEFAULT_WILAYA,
    commune: String(meta.commune ?? "").trim(),
    address: String(meta.address ?? "").trim(),
    instructions: String(meta.instructions ?? "").trim(),
  };
}

function parseAddressesFromMeta(user: User): CustomerAddress[] {
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  if (!Array.isArray(meta.addresses)) return [];
  return (meta.addresses as Array<Record<string, unknown>>)
    .filter((a) => a && typeof a === "object" && a.id)
    .map((a) => ({
      id: String(a.id),
      userId: user.id,
      label: String(a.label ?? "Domicile"),
      fullName: String(a.fullName ?? ""),
      phone: String(a.phone ?? ""),
      wilaya: String(a.wilaya ?? DEFAULT_WILAYA),
      commune: String(a.commune ?? ""),
      address: String(a.address ?? ""),
      instructions: String(a.instructions ?? ""),
      isDefault: Boolean(a.isDefault),
      createdAtISO: a.createdAtISO ? String(a.createdAtISO) : undefined,
      updatedAtISO: a.updatedAtISO ? String(a.updatedAtISO) : undefined,
    }));
}

function rowToCustomerProfile(r: Record<string, unknown>, emailFallback: string): CustomerProfile {
  return {
    userId: String(r.user_id),
    customerId: r.customer_id ? String(r.customer_id) : null,
    fullName: String(r.full_name ?? ""),
    phone: String(r.phone ?? ""),
    email: String(r.email ?? emailFallback),
    wilaya: String(r.wilaya ?? DEFAULT_WILAYA) || DEFAULT_WILAYA,
    commune: String(r.commune ?? ""),
    address: String(r.address ?? ""),
    instructions: String(r.instructions ?? ""),
    createdAtISO: r.created_at ? String(r.created_at) : undefined,
    updatedAtISO: r.updated_at ? String(r.updated_at) : undefined,
  };
}

function rowToCustomerAddress(r: Record<string, unknown>): CustomerAddress {
  return {
    id: String(r.id),
    userId: String(r.user_id),
    label: String(r.label ?? "Domicile"),
    fullName: String(r.full_name ?? ""),
    phone: String(r.phone ?? ""),
    wilaya: String(r.wilaya ?? DEFAULT_WILAYA),
    commune: String(r.commune ?? ""),
    address: String(r.address ?? ""),
    instructions: String(r.instructions ?? ""),
    isDefault: Boolean(r.is_default),
    createdAtISO: r.created_at ? String(r.created_at) : undefined,
    updatedAtISO: r.updated_at ? String(r.updated_at) : undefined,
  };
}

/**
 * Lie sans doublon un compte Supabase Auth à admin_customers.
 */
export async function ensureLinkedAdminCustomer(
  user: User,
  profile: {
    fullName: string;
    phone: string;
    email: string;
    wilaya: string;
    commune: string;
    address: string;
    instructions?: string;
  }
): Promise<string | null> {
  const admin = getSupabaseAdminClient();
  if (!admin) return null;

  // Essaye d'abord la fonction SQL atomique si la migration est appliquée
  const { data: rpcCid, error: rpcErr } = await admin.rpc("fn_link_customer_account", {
    p_user_id: user.id,
    p_full_name: profile.fullName,
    p_phone: profile.phone,
    p_email: profile.email,
    p_wilaya: profile.wilaya,
    p_commune: profile.commune,
    p_address: profile.address,
    p_instructions: profile.instructions ?? "",
  });

  if (!rpcErr && rpcCid) {
    return String(rpcCid);
  }

  // Fallback si la RPC n'est pas encore déployée
  const cleanPhone = normalizeAlgerianPhone(profile.phone);
  const cleanEmail = profile.email.trim().toLowerCase();

  const { data: byUser } = await admin
    .from("admin_customers")
    .select("*")
    .eq("auth_user_id", user.id)
    .is("deleted_at", null)
    .maybeSingle();

  let targetId: string | null = byUser ? String(byUser.id) : null;

  if (!targetId) {
    const { data: candidates } = await admin
      .from("admin_customers")
      .select("id,phone,email,auth_user_id")
      .is("deleted_at", null);

    const matched = (candidates ?? []).find((c) => {
      const rowAuth = c.auth_user_id ? String(c.auth_user_id) : null;
      if (rowAuth && rowAuth !== user.id) return false;
      const phoneMatch =
        cleanPhone.length >= 8 &&
        normalizeAlgerianPhone(String(c.phone ?? "")) === cleanPhone;
      const emailMatch =
        Boolean(cleanEmail) && String(c.email ?? "").trim().toLowerCase() === cleanEmail;
      return phoneMatch || emailMatch;
    });

    if (matched) targetId = String(matched.id);
  }

  if (targetId) {
    await admin
      .from("admin_customers")
      .update({
        auth_user_id: user.id,
        full_name: profile.fullName || undefined,
        phone: profile.phone || undefined,
        email: cleanEmail || undefined,
        wilaya: profile.wilaya || undefined,
        commune: profile.commune,
        address: profile.address,
        updated_at: new Date().toISOString(),
      })
      .eq("id", targetId);
    return targetId;
  }

  const newCustomerId = `cust-${user.id.replace(/-/g, "")}`;
  const { error: insErr } = await admin.from("admin_customers").upsert(
    {
      id: newCustomerId,
      auth_user_id: user.id,
      full_name: profile.fullName || "Client",
      phone: profile.phone || "",
      email: cleanEmail || null,
      wilaya: profile.wilaya || DEFAULT_WILAYA,
      commune: profile.commune || "",
      address: profile.address || "",
      is_demo: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" }
  );

  return insErr ? null : newCustomerId;
}

export async function loadCustomerProfileAndAddresses(
  session: VerifiedCustomerSession
): Promise<{
  profile: CustomerProfile;
  addresses: CustomerAddress[];
}> {
  const { user, accessToken } = session;
  const userClient = getSupabaseUserClient(accessToken);
  const admin = getSupabaseAdminClient();
  const fallbackProfile = buildFallbackProfileFromUser(user);

  let profile: CustomerProfile | null = null;
  let addresses: CustomerAddress[] = [];
  let tablesAvailable = true;

  if (userClient) {
    const { data: profRow, error: profErr } = await userClient
      .from("customer_profiles")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();

    if (profErr) {
      if (isSchemaMissingError(profErr)) {
        tablesAvailable = false;
      }
    } else if (profRow) {
      profile = rowToCustomerProfile(
        profRow as Record<string, unknown>,
        fallbackProfile.email
      );
    }

    if (tablesAvailable) {
      const { data: addrRows, error: addrErr } = await userClient
        .from("customer_addresses")
        .select("*")
        .eq("user_id", user.id)
        .order("is_default", { ascending: false })
        .order("created_at", { ascending: false });

      if (addrErr) {
        if (isSchemaMissingError(addrErr)) {
          tablesAvailable = false;
        }
      } else if (addrRows) {
        addresses = addrRows.map((r) => rowToCustomerAddress(r as Record<string, unknown>));
      }
    }
  } else {
    tablesAvailable = false;
  }

  // Fallback admin_customers si customer_profiles est absent ou vide
  if (!profile && admin) {
    const { data: custRow } = await admin
      .from("admin_customers")
      .select("*")
      .eq("auth_user_id", user.id)
      .is("deleted_at", null)
      .maybeSingle();

    if (custRow) {
      profile = {
        userId: user.id,
        customerId: String(custRow.id),
        fullName: String(custRow.full_name ?? fallbackProfile.fullName),
        phone: String(custRow.phone ?? fallbackProfile.phone),
        email: String(custRow.email ?? fallbackProfile.email),
        wilaya: String(custRow.wilaya ?? fallbackProfile.wilaya) || DEFAULT_WILAYA,
        commune: String(custRow.commune ?? fallbackProfile.commune),
        address: String(custRow.address ?? fallbackProfile.address),
        instructions: fallbackProfile.instructions,
      };
    }
  }

  if (!profile) {
    profile = fallbackProfile;
    if (tablesAvailable && admin) {
      await ensureLinkedAdminCustomer(user, profile);
    }
  }

  if (!tablesAvailable && addresses.length === 0) {
    addresses = parseAddressesFromMeta(user);
  }

  return { profile, addresses };
}

export async function saveCustomerProfile(
  session: VerifiedCustomerSession,
  input: {
    fullName: string;
    phone: string;
    wilaya: string;
    commune: string;
    address: string;
    instructions: string;
  }
): Promise<CustomerProfile> {
  const { user, accessToken } = session;
  const email = String(user.email ?? "").trim();
  const userClient = getSupabaseUserClient(accessToken);
  const admin = getSupabaseAdminClient();

  const customerId = await ensureLinkedAdminCustomer(user, {
    ...input,
    email,
  });

  if (userClient) {
    const { data: upserted, error } = await userClient
      .from("customer_profiles")
      .upsert(
        {
          user_id: user.id,
          customer_id: customerId,
          full_name: input.fullName,
          phone: input.phone,
          email,
          wilaya: input.wilaya,
          commune: input.commune,
          address: input.address,
          instructions: input.instructions,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id" }
      )
      .select("*")
      .maybeSingle();

    if (!error && upserted) {
      // Synchronise également user_metadata Auth pour cohérence
      if (admin) {
        await admin.auth.admin.updateUserById(user.id, {
          user_metadata: {
            ...(user.user_metadata ?? {}),
            full_name: input.fullName,
            phone: input.phone,
            wilaya: input.wilaya,
            commune: input.commune,
            address: input.address,
            instructions: input.instructions,
            customer_id: customerId,
          },
        });
      }
      return rowToCustomerProfile(upserted as Record<string, unknown>, email);
    }
  }

  // Fallback user_metadata Supabase Auth
  if (admin) {
    await admin.auth.admin.updateUserById(user.id, {
      user_metadata: {
        ...(user.user_metadata ?? {}),
        full_name: input.fullName,
        phone: input.phone,
        wilaya: input.wilaya,
        commune: input.commune,
        address: input.address,
        instructions: input.instructions,
        customer_id: customerId,
      },
    });
  }

  return {
    userId: user.id,
    customerId,
    fullName: input.fullName,
    phone: input.phone,
    email,
    wilaya: input.wilaya,
    commune: input.commune,
    address: input.address,
    instructions: input.instructions,
    updatedAtISO: new Date().toISOString(),
  };
}

export async function addCustomerAddress(
  session: VerifiedCustomerSession,
  input: {
    label: string;
    fullName: string;
    phone: string;
    wilaya: string;
    commune: string;
    address: string;
    instructions: string;
    isDefault?: boolean;
  }
): Promise<CustomerAddress[]> {
  const { user, accessToken } = session;
  const userClient = getSupabaseUserClient(accessToken);
  const admin = getSupabaseAdminClient();

  if (userClient) {
    if (input.isDefault) {
      await userClient
        .from("customer_addresses")
        .update({ is_default: false })
        .eq("user_id", user.id);
    }

    const { error } = await userClient.from("customer_addresses").insert({
      user_id: user.id,
      label: input.label || "Adresse",
      full_name: input.fullName,
      phone: input.phone,
      wilaya: input.wilaya,
      commune: input.commune,
      address: input.address,
      instructions: input.instructions,
      is_default: Boolean(input.isDefault),
    });

    if (!error) {
      const { data: list } = await userClient
        .from("customer_addresses")
        .select("*")
        .eq("user_id", user.id)
        .order("is_default", { ascending: false })
        .order("created_at", { ascending: false });
      return (list ?? []).map((r) => rowToCustomerAddress(r as Record<string, unknown>));
    }

    if (!isSchemaMissingError(error)) {
      throw new Error(error.message);
    }
  }

  // Fallback user_metadata
  const current = parseAddressesFromMeta(user);
  const newAddr: CustomerAddress = {
    id: `addr-${Date.now()}`,
    userId: user.id,
    label: input.label || "Adresse",
    fullName: input.fullName,
    phone: input.phone,
    wilaya: input.wilaya,
    commune: input.commune,
    address: input.address,
    instructions: input.instructions,
    isDefault: Boolean(input.isDefault) || current.length === 0,
    createdAtISO: new Date().toISOString(),
  };
  const nextList = [
    newAddr,
    ...current.map((a) => (newAddr.isDefault ? { ...a, isDefault: false } : a)),
  ];
  if (admin) {
    await admin.auth.admin.updateUserById(user.id, {
      user_metadata: { ...(user.user_metadata ?? {}), addresses: nextList },
    });
  }
  return nextList;
}

export async function updateCustomerAddress(
  session: VerifiedCustomerSession,
  addressId: string,
  patch: Partial<{
    label: string;
    fullName: string;
    phone: string;
    wilaya: string;
    commune: string;
    address: string;
    instructions: string;
    isDefault: boolean;
  }>
): Promise<CustomerAddress[]> {
  const { user, accessToken } = session;
  const userClient = getSupabaseUserClient(accessToken);
  const admin = getSupabaseAdminClient();

  if (userClient) {
    if (patch.isDefault) {
      await userClient
        .from("customer_addresses")
        .update({ is_default: false })
        .eq("user_id", user.id);
    }

    const updateRow: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };
    if (patch.label !== undefined) updateRow.label = patch.label;
    if (patch.fullName !== undefined) updateRow.full_name = patch.fullName;
    if (patch.phone !== undefined) updateRow.phone = patch.phone;
    if (patch.wilaya !== undefined) updateRow.wilaya = patch.wilaya;
    if (patch.commune !== undefined) updateRow.commune = patch.commune;
    if (patch.address !== undefined) updateRow.address = patch.address;
    if (patch.instructions !== undefined) updateRow.instructions = patch.instructions;
    if (patch.isDefault !== undefined) updateRow.is_default = patch.isDefault;

    const { error } = await userClient
      .from("customer_addresses")
      .update(updateRow)
      .eq("id", addressId)
      .eq("user_id", user.id);

    if (!error) {
      const { data: list } = await userClient
        .from("customer_addresses")
        .select("*")
        .eq("user_id", user.id)
        .order("is_default", { ascending: false })
        .order("created_at", { ascending: false });
      return (list ?? []).map((r) => rowToCustomerAddress(r as Record<string, unknown>));
    }

    if (!isSchemaMissingError(error)) {
      throw new Error(error.message);
    }
  }

  const current = parseAddressesFromMeta(user);
  const nextList = current.map((a) => {
    if (a.id === addressId) {
      return {
        ...a,
        ...patch,
        updatedAtISO: new Date().toISOString(),
      };
    }
    return patch.isDefault ? { ...a, isDefault: false } : a;
  });

  if (admin) {
    await admin.auth.admin.updateUserById(user.id, {
      user_metadata: { ...(user.user_metadata ?? {}), addresses: nextList },
    });
  }
  return nextList;
}

export async function deleteCustomerAddress(
  session: VerifiedCustomerSession,
  addressId: string
): Promise<CustomerAddress[]> {
  const { user, accessToken } = session;
  const userClient = getSupabaseUserClient(accessToken);
  const admin = getSupabaseAdminClient();

  if (userClient) {
    const { error } = await userClient
      .from("customer_addresses")
      .delete()
      .eq("id", addressId)
      .eq("user_id", user.id);

    if (!error) {
      const { data: list } = await userClient
        .from("customer_addresses")
        .select("*")
        .eq("user_id", user.id)
        .order("is_default", { ascending: false })
        .order("created_at", { ascending: false });
      return (list ?? []).map((r) => rowToCustomerAddress(r as Record<string, unknown>));
    }

    if (!isSchemaMissingError(error)) {
      throw new Error(error.message);
    }
  }

  const nextList = parseAddressesFromMeta(user).filter((a) => a.id !== addressId);
  if (admin) {
    await admin.auth.admin.updateUserById(user.id, {
      user_metadata: { ...(user.user_metadata ?? {}), addresses: nextList },
    });
  }
  return nextList;
}

/**
 * Retourne exclusivement les commandes du client authentifié.
 * Utilise d'abord le client RLS utilisateur (qui applique auth.uid()),
 * puis complète si besoin via customer_id lié à auth_user_id = user.id.
 */
export async function listOrdersForCustomer(
  session: VerifiedCustomerSession
): Promise<TrackedOrderView[]> {
  const { user, accessToken } = session;
  const userClient = getSupabaseUserClient(accessToken);
  const admin = getSupabaseAdminClient();

  let orderRows: Record<string, unknown>[] = [];

  if (userClient) {
    const { data, error } = await userClient
      .from("admin_orders")
      .select("*")
      .is("deleted_at", null)
      .order("created_at", { ascending: false });

    if (!error && Array.isArray(data)) {
      orderRows = data as Record<string, unknown>[];
    }
  }

  if (orderRows.length === 0 && admin) {
    const { data: custRows } = await admin
      .from("admin_customers")
      .select("id")
      .eq("auth_user_id", user.id)
      .is("deleted_at", null);

    const custIds = (custRows ?? []).map((c) => String(c.id));

    if (custIds.length > 0) {
      const { data } = await admin
        .from("admin_orders")
        .select("*")
        .in("customer_id", custIds)
        .is("deleted_at", null)
        .order("created_at", { ascending: false });

      if (Array.isArray(data)) {
        orderRows = data as Record<string, unknown>[];
      }
    }
  }

  if (orderRows.length === 0) return [];

  const orders = orderRows.map(rowToOrder);
  const orderIds = orders.map((o) => o.id);

  const histClient = userClient ?? admin;
  if (histClient && orderIds.length > 0) {
    const { data: histRows } = await histClient
      .from("order_status_history")
      .select("*")
      .in("order_id", orderIds)
      .order("changed_at", { ascending: true });

    if (Array.isArray(histRows)) {
      const histMap = new Map<string, ReturnType<typeof rowToOrderStatusHistory>[]>();
      for (const hr of histRows) {
        const entry = rowToOrderStatusHistory(hr as Record<string, unknown>);
        const list = histMap.get(entry.orderId) ?? [];
        list.push(entry);
        histMap.set(entry.orderId, list);
      }
      for (const ord of orders) {
        const h = histMap.get(ord.id);
        if (h && h.length > 0) ord.statusHistory = h;
      }
    }
  }

  return orders.map((o) => {
    const paymentMethodLabel =
      o.formula === 1
        ? getPaymentMethodLabel(o.cashPaymentMethod ?? "cod")
        : o.formula === 2
          ? `Avance (${getPaymentMethodLabel(o.advancePaymentMethod ?? "baridimob")}) + Solde (${getPaymentMethodLabel(o.balanceMethod ?? "cod_cash")})`
          : "Facilité 3 mois (0% intérêt)";

    return {
      reference: o.reference,
      createdAtISO: o.createdAtISO,
      updatedAtISO: o.updatedAtISO,
      status: o.status,
      paymentStatus: o.paymentStatus,
      formula: o.formula,
      customerName: o.customer.fullName.replace(/\s*\(Démo\)/gi, ""),
      phone: o.customer.phone,
      wilaya: o.customer.wilaya,
      commune: o.customer.commune,
      address: o.customer.address,
      items: o.items,
      totalDA: o.totalDA,
      paidDA: o.paidDA,
      remainingDA: o.remainingDA,
      currency: o.currency,
      totalEUR: o.totalEUR ?? (o.currency === "EUR" ? convertDAToEUR(o.totalDA) : undefined),
      paymentMethodLabel,
      dueDateLabel: o.dueDateLabel,
      statusHistory: o.statusHistory,
    };
  });
}

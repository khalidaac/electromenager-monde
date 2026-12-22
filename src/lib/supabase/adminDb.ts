import { type SupabaseClient, type User } from "@supabase/supabase-js";
import type { ConfirmedOrderRecord } from "@/data/orderConfirmation";
import { convertDAToEUR, DEFAULT_EUR_TO_DA_RATE, getPaymentMethodLabel } from "@/data/currency";
import type { TrackedOrderView } from "@/data/orderTracking";
import { convertConfirmedOrderToAdminOrder } from "@/lib/admin/repository";
import { createInitialAdminSnapshot, DEFAULT_ADMIN_SETTINGS } from "@/lib/admin/seed";
import type {
  AdminDatabaseSnapshot,
  AdminOrder,
  AdminOrderStatus,
  AdminPaymentRecord,
  OrderStatusHistoryEntry,
} from "@/lib/admin/types";
import {
  brandCategoriesToRows,
  brandToRow,
  categoryToRow,
  customerToRow,
  orderItemsToRows,
  orderToRow,
  productToRow,
  promotionProductsToRows,
  promotionToRow,
  rowToBrand,
  rowToCategory,
  rowToCustomer,
  rowToOrder,
  rowToOrderStatusHistory,
  rowToPaymentRecord,
  rowToProduct,
  rowToPromotion,
  rowToSettings,
  settingsToRow,
} from "./mappers";
import { getSupabaseAdminClient } from "./server";
import { ensureLinkedAdminCustomer } from "./customerAuth";

export function normalizeAlgerianPhone(phone: string): string {
  const digits = phone.replace(/[^0-9+]/g, "");
  return digits.replace(/^(\+213|00213)/, "0");
}

export function isSchemaMissingError(err: { code?: string; message?: string } | null): boolean {
  if (!err) return false;
  const code = err.code ?? "";
  const msg = (err.message ?? "").toLowerCase();
  return (
    code === "PGRST205" ||
    code === "PGRST204" ||
    code === "42P01" ||
    msg.includes("could not find the table") ||
    (msg.includes("could not find the") && msg.includes("column")) ||
    msg.includes("does not exist")
  );
}

async function softOrSafeDeleteRemovedRows(
  supabase: SupabaseClient,
  table: string,
  keepIds: string[]
) {
  const { data: existingRows, error } = await supabase
    .from(table)
    .select("id")
    .is("deleted_at", null);
  if (error || !existingRows) return;

  const keepSet = new Set(keepIds);
  const toRemove = existingRows
    .map((r) => String((r as { id: unknown }).id))
    .filter((id) => !keepSet.has(id));

  if (toRemove.length === 0) return;

  const { error: delErr } = await supabase.from(table).delete().in("id", toRemove);
  if (delErr) {
    // Fallback to soft-delete when foreign keys prevent physical deletion
    await supabase
      .from(table)
      .update({ deleted_at: new Date().toISOString() })
      .in("id", toRemove);
  }
}

export async function upsertSnapshotToSupabase(
  snapshot: AdminDatabaseSnapshot,
  syncDeletes = true
): Promise<{ ok: boolean; schemaMissing?: boolean; error?: string }> {
  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    return { ok: false, error: "Variables d'environnement Supabase manquantes." };
  }

  const brandIdBySlug = new Map(snapshot.brands.map((b) => [b.slug, b.id]));
  const categoryIdBySlug = new Map(snapshot.categories.map((c) => [c.slug, c.id]));
  const validProductIds = new Set(snapshot.products.map((p) => p.id));

  // Upsert parent tables first (categories, brands, products, promotions, customers, orders)
  // Note: We intentionally DO NOT bulk-delete admin_orders to preserve historical orders/payments.
  const tasks: Array<{
    table: string;
    rows: Record<string, unknown>[];
    ids: string[];
    allowDelete: boolean;
  }> = [
    {
      table: "admin_categories",
      rows: snapshot.categories.map(categoryToRow),
      ids: snapshot.categories.map((c) => c.id),
      allowDelete: syncDeletes,
    },
    {
      table: "admin_brands",
      rows: snapshot.brands.map(brandToRow),
      ids: snapshot.brands.map((b) => b.id),
      allowDelete: syncDeletes,
    },
    {
      table: "admin_products",
      rows: snapshot.products.map((p) =>
        productToRow(p, brandIdBySlug, categoryIdBySlug)
      ),
      ids: snapshot.products.map((p) => p.id),
      allowDelete: syncDeletes,
    },
    {
      table: "admin_promotions",
      rows: snapshot.promotions.map(promotionToRow),
      ids: snapshot.promotions.map((p) => p.id),
      allowDelete: syncDeletes,
    },
    {
      table: "admin_customers",
      rows: snapshot.customers.map(customerToRow),
      ids: snapshot.customers.map((c) => c.id),
      allowDelete: syncDeletes,
    },
    {
      table: "admin_orders",
      rows: snapshot.orders.map(orderToRow),
      ids: snapshot.orders.map((o) => o.id),
      allowDelete: false,
    },
  ];

  for (const t of tasks) {
    if (t.rows.length > 0) {
      const { error } = await supabase.from(t.table).upsert(t.rows, { onConflict: "id" });
      if (error) {
        if (isSchemaMissingError(error)) {
          return { ok: false, schemaMissing: true, error: error.message };
        }
        return { ok: false, error: `${t.table}: ${error.message}` };
      }
    }
    if (t.allowDelete) {
      await softOrSafeDeleteRemovedRows(supabase, t.table, t.ids);
    }
  }

  // Sync N-N brand_categories (best-effort)
  const brandCatRows = brandCategoriesToRows(snapshot.brands, snapshot.categories);
  const { error: bcCheckErr } = await supabase
    .from("brand_categories")
    .select("brand_id")
    .limit(1);
  if (!bcCheckErr) {
    if (syncDeletes && snapshot.brands.length > 0) {
      await supabase
        .from("brand_categories")
        .delete()
        .in("brand_id", snapshot.brands.map((b) => b.id));
    }
    if (brandCatRows.length > 0) {
      await supabase
        .from("brand_categories")
        .upsert(brandCatRows, { onConflict: "brand_id,category_id" });
    }
  }

  // Sync N-N promotion_products (best-effort)
  const promoProdRows = promotionProductsToRows(snapshot.promotions, validProductIds);
  const { error: ppCheckErr } = await supabase
    .from("promotion_products")
    .select("promotion_id")
    .limit(1);
  if (!ppCheckErr) {
    if (syncDeletes && snapshot.promotions.length > 0) {
      await supabase
        .from("promotion_products")
        .delete()
        .in("promotion_id", snapshot.promotions.map((p) => p.id));
    }
    if (promoProdRows.length > 0) {
      await supabase
        .from("promotion_products")
        .upsert(promoProdRows, { onConflict: "promotion_id,product_id" });
    }
  }

  // Ensure seeded/admin orders have immutable snapshot rows in order_items
  if (snapshot.orders.length > 0) {
    const { data: existingOrderItems, error: oiErr } = await supabase
      .from("order_items")
      .select("order_id");
    if (!oiErr) {
      const hasItemsSet = new Set(
        (existingOrderItems ?? []).map((r) => String((r as { order_id: unknown }).order_id))
      );
      const missingItemRows = snapshot.orders
        .filter((o) => !hasItemsSet.has(o.id) && o.items.length > 0)
        .flatMap((o) => orderItemsToRows(o, validProductIds));
      if (missingItemRows.length > 0) {
        await supabase.from("order_items").insert(missingItemRows);
      }
    }
  }

  const { error: settingsErr } = await supabase
    .from("store_settings")
    .upsert(settingsToRow(snapshot.settings), { onConflict: "id" });

  if (settingsErr) {
    if (isSchemaMissingError(settingsErr)) {
      return { ok: false, schemaMissing: true, error: settingsErr.message };
    }
    return { ok: false, error: `store_settings: ${settingsErr.message}` };
  }

  return { ok: true };
}

export async function fetchSnapshotFromSupabase(): Promise<
  | { status: "ok"; snapshot: AdminDatabaseSnapshot; seeded: boolean }
  | { status: "schema_missing" }
  | { status: "unconfigured" }
  | { status: "error"; error: string }
> {
  const supabase = getSupabaseAdminClient();
  if (!supabase) return { status: "unconfigured" };

  const [catRes, brandRes, prodRes, promoRes, custRes, ordRes, setRes] =
    await Promise.all([
      supabase.from("admin_categories").select("*").is("deleted_at", null).order("display_order", { ascending: true }),
      supabase.from("admin_brands").select("*").is("deleted_at", null),
      supabase.from("admin_products").select("*").is("deleted_at", null),
      supabase.from("admin_promotions").select("*").is("deleted_at", null),
      supabase.from("admin_customers").select("*").is("deleted_at", null).order("created_at", { ascending: false }),
      supabase.from("admin_orders").select("*").is("deleted_at", null).order("created_at", { ascending: false }),
      supabase.from("store_settings").select("*").eq("id", "default").maybeSingle(),
    ]);

  const errors = [
    catRes.error,
    brandRes.error,
    prodRes.error,
    promoRes.error,
    custRes.error,
    ordRes.error,
    setRes.error,
  ].filter(Boolean);

  if (errors.length > 0) {
    const first = errors[0]!;
    if (isSchemaMissingError(first)) {
      return { status: "schema_missing" };
    }
    return { status: "error", error: first.message };
  }

  const isEmptyDb =
    (prodRes.data?.length ?? 0) === 0 &&
    (catRes.data?.length ?? 0) === 0 &&
    (brandRes.data?.length ?? 0) === 0;

  if (isEmptyDb) {
    const seed = createInitialAdminSnapshot();
    const seedRes = await upsertSnapshotToSupabase(seed, false);
    if (seedRes.schemaMissing) return { status: "schema_missing" };
    if (!seedRes.ok) return { status: "error", error: seedRes.error ?? "Seed failed" };
    return { status: "ok", snapshot: seed, seeded: true };
  }

  // Enrich orders with relational statusHistory & payments, and promotions with productIds
  const [histRes, payRes, ppRes] = await Promise.all([
    supabase.from("order_status_history").select("*").order("changed_at", { ascending: true }),
    supabase.from("payments").select("*").order("created_at", { ascending: false }),
    supabase.from("promotion_products").select("*"),
  ]);

  const historyByOrder = new Map<string, OrderStatusHistoryEntry[]>();
  if (!histRes.error && histRes.data) {
    for (const row of histRes.data) {
      const entry = rowToOrderStatusHistory(row as Record<string, unknown>);
      const list = historyByOrder.get(entry.orderId) ?? [];
      list.push(entry);
      historyByOrder.set(entry.orderId, list);
    }
  }

  const paymentsByOrder = new Map<string, AdminPaymentRecord[]>();
  if (!payRes.error && payRes.data) {
    for (const row of payRes.data) {
      const entry = rowToPaymentRecord(row as Record<string, unknown>);
      const list = paymentsByOrder.get(entry.orderId) ?? [];
      list.push(entry);
      paymentsByOrder.set(entry.orderId, list);
    }
  }

  const productsByPromo = new Map<string, string[]>();
  if (!ppRes.error && ppRes.data) {
    for (const row of ppRes.data as Array<{ promotion_id?: string; product_id?: string }>) {
      if (row.promotion_id && row.product_id) {
        const list = productsByPromo.get(row.promotion_id) ?? [];
        list.push(row.product_id);
        productsByPromo.set(row.promotion_id, list);
      }
    }
  }

  const snapshot: AdminDatabaseSnapshot = {
    version: 2,
    categories: (catRes.data ?? []).map((r) => rowToCategory(r as Record<string, unknown>)),
    brands: (brandRes.data ?? []).map((r) => rowToBrand(r as Record<string, unknown>)),
    products: (prodRes.data ?? []).map((r) => rowToProduct(r as Record<string, unknown>)),
    promotions: (promoRes.data ?? []).map((r) => {
      const promo = rowToPromotion(r as Record<string, unknown>);
      const linked = productsByPromo.get(promo.id);
      if (linked && linked.length > 0) promo.productIds = linked;
      return promo;
    }),
    customers: (custRes.data ?? []).map((r) => rowToCustomer(r as Record<string, unknown>)),
    orders: (ordRes.data ?? []).map((r) => {
      const ord = rowToOrder(r as Record<string, unknown>);
      const hist = historyByOrder.get(ord.id);
      if (hist && hist.length > 0) ord.statusHistory = hist;
      const pays = paymentsByOrder.get(ord.id);
      if (pays && pays.length > 0) ord.payments = pays;
      return ord;
    }),
    settings: rowToSettings(
      setRes.data as Record<string, unknown> | null,
      DEFAULT_ADMIN_SETTINGS
    ),
    updatedAtISO: new Date().toISOString(),
  };

  return { status: "ok", snapshot, seeded: false };
}

export async function insertStorefrontOrderToSupabase(
  record: ConfirmedOrderRecord,
  authenticatedUser?: User | null
): Promise<{
  ok: boolean;
  duplicate?: boolean;
  insufficientStock?: string;
  order?: AdminOrder;
  schemaMissing?: boolean;
  error?: string;
}> {
  const supabase = getSupabaseAdminClient();
  if (!supabase) return { ok: false, error: "Supabase non configuré." };

  const adminOrder = convertConfirmedOrderToAdminOrder(record);
  if (authenticatedUser) {
    adminOrder.userId = authenticatedUser.id;
  }

  // 1. Check duplicate order reference first
  const { data: existingOrder, error: dupErr } = await supabase
    .from("admin_orders")
    .select("*")
    .eq("reference", adminOrder.reference)
    .maybeSingle();

  if (dupErr && isSchemaMissingError(dupErr)) {
    return { ok: false, schemaMissing: true, error: dupErr.message };
  }

  if (existingOrder) {
    return {
      ok: true,
      duplicate: true,
      order: rowToOrder(existingOrder as Record<string, unknown>),
    };
  }

  // 2. Validate product availability, stock, and authoritative server-side prices in DB
  let authoritativeSubtotal = 0;
  let matchedAnyDbPrice = false;
  for (const item of adminOrder.items) {
    const qty = Math.max(1, item.quantity);
    if (!item.product?.id) {
      authoritativeSubtotal += Math.max(0, Number(item.product?.priceDA ?? 0)) * qty;
      continue;
    }
    const { data: prodRow } = await supabase
      .from("admin_products")
      .select("id,name,price_da,stock_quantity,active,deleted_at")
      .eq("id", item.product.id)
      .maybeSingle();

    if (prodRow) {
      if (prodRow.active === false || prodRow.deleted_at) {
        return {
          ok: false,
          error: `Le produit « ${String(prodRow.name)} » n'est plus disponible à la vente.`,
        };
      }
      if (Number(prodRow.stock_quantity) < qty) {
        return {
          ok: false,
          insufficientStock: `Stock insuffisant pour « ${String(prodRow.name)} » (disponible : ${Number(prodRow.stock_quantity)}, demandé : ${qty}).`,
        };
      }
      const dbPrice = Number(prodRow.price_da);
      if (Number.isFinite(dbPrice) && dbPrice > 0) {
        item.product = { ...item.product, priceDA: dbPrice };
        authoritativeSubtotal += dbPrice * qty;
        matchedAnyDbPrice = true;
      } else {
        authoritativeSubtotal += Math.max(0, Number(item.product.priceDA ?? 0)) * qty;
      }
    } else {
      authoritativeSubtotal += Math.max(0, Number(item.product.priceDA ?? 0)) * qty;
    }
  }

  if (matchedAnyDbPrice && authoritativeSubtotal > 0) {
    adminOrder.subtotalDA = authoritativeSubtotal;
    adminOrder.totalDA = authoritativeSubtotal;
    if (adminOrder.formula === 2 && typeof adminOrder.declaredAdvanceDA === "number") {
      const clampedAdvance = Math.max(0, Math.min(authoritativeSubtotal, adminOrder.declaredAdvanceDA));
      adminOrder.declaredAdvanceDA = clampedAdvance;
    }
    const clampedPaid = Math.max(0, Math.min(authoritativeSubtotal, adminOrder.paidDA ?? 0));
    adminOrder.paidDA = clampedPaid;
    adminOrder.remainingDA = Math.max(0, authoritativeSubtotal - clampedPaid);
  }

  // 3. Try atomic PostgreSQL RPC first
  const { error: rpcErr } = await supabase.rpc("rpc_create_storefront_order", {
    p_order: {
      ...adminOrder,
      userId: authenticatedUser?.id ?? null,
    },
    p_items: adminOrder.items,
  });

  if (!rpcErr) {
    if (authenticatedUser) {
      const linkedCid = await ensureLinkedAdminCustomer(authenticatedUser, {
        fullName: record.fullName,
        phone: record.phone,
        email: record.email ?? authenticatedUser.email ?? "",
        wilaya: record.wilaya,
        commune: record.commune,
        address: record.address,
        instructions: record.instructions,
      });
      if (linkedCid) {
        await supabase
          .from("admin_orders")
          .update({ customer_id: linkedCid })
          .eq("reference", adminOrder.reference);
      }
      // Best-effort si la colonne user_id existe suite à la migration 202612030001
      await supabase
        .from("admin_orders")
        .update({ user_id: authenticatedUser.id })
        .eq("reference", adminOrder.reference);
    }

    const { data: createdRow } = await supabase
      .from("admin_orders")
      .select("*")
      .eq("reference", adminOrder.reference)
      .maybeSingle();

    return {
      ok: true,
      order: createdRow
        ? rowToOrder(createdRow as Record<string, unknown>)
        : adminOrder,
    };
  }

  // If RPC error came from insufficient stock or business exception
  if (rpcErr.message?.toLowerCase().includes("stock insuffisant")) {
    return { ok: false, insufficientStock: rpcErr.message };
  }

  if (isSchemaMissingError(rpcErr)) {
    return { ok: false, schemaMissing: true, error: rpcErr.message };
  }

  // 4. Structured relational fallback when RPC isn't present
  let customerId: string | undefined;
  if (authenticatedUser) {
    const linkedCid = await ensureLinkedAdminCustomer(authenticatedUser, {
      fullName: record.fullName,
      phone: record.phone,
      email: record.email ?? authenticatedUser.email ?? "",
      wilaya: record.wilaya,
      commune: record.commune,
      address: record.address,
      instructions: record.instructions,
    });
    if (linkedCid) customerId = linkedCid;
  }

  if (!customerId) {
    const cleanPhone = normalizeAlgerianPhone(record.phone);
    const { data: existingCustomers } = await supabase
      .from("admin_customers")
      .select("id,phone");

    const matchedCustomer = (existingCustomers ?? []).find(
      (c) => normalizeAlgerianPhone(String((c as { phone: string }).phone)) === cleanPhone
    ) as { id: string } | undefined;

    customerId = matchedCustomer?.id || `cust-${cleanPhone || Date.now()}`;
    if (!matchedCustomer) {
      await supabase.from("admin_customers").upsert(
        customerToRow({
          id: customerId,
          fullName: record.fullName,
          phone: record.phone,
          email: record.email,
          wilaya: record.wilaya,
          commune: record.commune,
          address: record.address,
          createdAtISO: adminOrder.createdAtISO,
          isDemo: false,
        }),
        { onConflict: "id" }
      );
    }
  }
  adminOrder.customerId = customerId;

  const { error: orderErr } = await supabase
    .from("admin_orders")
    .insert(orderToRow(adminOrder));

  if (!orderErr && authenticatedUser) {
    await supabase
      .from("admin_orders")
      .update({ user_id: authenticatedUser.id })
      .eq("id", adminOrder.id);
  }

  if (orderErr) {
    if (isSchemaMissingError(orderErr)) {
      return { ok: false, schemaMissing: true, error: orderErr.message };
    }
    return { ok: false, error: orderErr.message };
  }

  // Insert immutable order_items + initial history + stock adjustments best-effort
  const itemRows = orderItemsToRows(adminOrder);
  if (itemRows.length > 0) {
    await supabase.from("order_items").insert(itemRows);
  }

  const { data: existingHist } = await supabase
    .from("order_status_history")
    .select("id")
    .eq("order_id", adminOrder.id)
    .limit(1);

  if (!existingHist || existingHist.length === 0) {
    await supabase.from("order_status_history").insert({
      order_id: adminOrder.id,
      previous_status: null,
      new_status: "en_attente",
      note: "Commande enregistrée depuis la boutique publique.",
      changed_by: "storefront",
      changed_at: adminOrder.createdAtISO,
    });
  }

  for (const item of adminOrder.items) {
    if (!item.product?.id) continue;
    await adjustStockInSupabase(
      item.product.id,
      -Math.max(1, item.quantity),
      "order_created",
      adminOrder.reference,
      "Réservation commande boutique",
      "storefront"
    );
  }

  return { ok: true, order: adminOrder };
}

export async function recordPaymentInSupabase(params: {
  orderId: string;
  amount: number;
  currency?: "DZD" | "EUR";
  paymentMethod: string;
  transactionRef?: string;
  receiptUrl?: string | null;
  status?: "en_attente" | "valide" | "refuse" | "rembourse";
  notes?: string;
}): Promise<{
  ok: boolean;
  schemaMissing?: boolean;
  order?: AdminOrder;
  error?: string;
}> {
  const supabase = getSupabaseAdminClient();
  if (!supabase) return { ok: false, error: "Supabase non configuré." };

  const { data: orderRow, error: findErr } = await supabase
    .from("admin_orders")
    .select("*")
    .eq("id", params.orderId)
    .maybeSingle();

  if (findErr) {
    if (isSchemaMissingError(findErr)) return { ok: false, schemaMissing: true, error: findErr.message };
    return { ok: false, error: findErr.message };
  }
  if (!orderRow) return { ok: false, error: "Commande introuvable." };

  const currency = params.currency ?? "DZD";
  const amount = Math.max(0, Number(params.amount));
  const amountDA =
    currency === "EUR" ? Math.round(amount * DEFAULT_EUR_TO_DA_RATE) : amount;
  const paymentStatus = params.status ?? "valide";

  const { error: insertErr } = await supabase.from("payments").insert({
    order_id: params.orderId,
    customer_id: (orderRow as { customer_id?: string }).customer_id ?? null,
    amount,
    currency,
    amount_da_equivalent: amountDA,
    payment_method: params.paymentMethod,
    transaction_ref: params.transactionRef ?? null,
    status: paymentStatus,
    receipt_url: params.receiptUrl ?? null,
    notes: params.notes ?? null,
    paid_at: paymentStatus === "valide" ? new Date().toISOString() : null,
  });

  if (insertErr) {
    if (isSchemaMissingError(insertErr)) return { ok: false, schemaMissing: true, error: insertErr.message };
    return { ok: false, error: insertErr.message };
  }

  const { data: updatedOrder } = await supabase
    .from("admin_orders")
    .select("*")
    .eq("id", params.orderId)
    .maybeSingle();

  return {
    ok: true,
    order: updatedOrder ? rowToOrder(updatedOrder as Record<string, unknown>) : undefined,
  };
}

export async function updateOrderStatusInSupabase(params: {
  orderId: string;
  nextStatus: AdminOrderStatus;
  note?: string;
  changedBy?: string;
}): Promise<{
  ok: boolean;
  schemaMissing?: boolean;
  order?: AdminOrder;
  error?: string;
}> {
  const supabase = getSupabaseAdminClient();
  if (!supabase) return { ok: false, error: "Supabase non configuré." };

  const { data: currentRow, error: findErr } = await supabase
    .from("admin_orders")
    .select("*")
    .eq("id", params.orderId)
    .maybeSingle();

  if (findErr) {
    if (isSchemaMissingError(findErr)) return { ok: false, schemaMissing: true, error: findErr.message };
    return { ok: false, error: findErr.message };
  }
  if (!currentRow) return { ok: false, error: "Commande introuvable." };

  const currentOrder = rowToOrder(currentRow as Record<string, unknown>);
  const prevStatus = currentOrder.status;
  const isCancelling = params.nextStatus === "annulee" && prevStatus !== "annulee";

  // Update order status first with atomic guard on cancellation to prevent double stock restoration
  let updateQuery = supabase
    .from("admin_orders")
    .update({
      status: params.nextStatus,
      notes: params.note ?? currentOrder.notes ?? null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", params.orderId);

  if (isCancelling) {
    updateQuery = updateQuery.neq("status", "annulee");
  }

  const { data: updatedRows, error: updErr } = await updateQuery.select("id");

  if (updErr) {
    if (isSchemaMissingError(updErr)) return { ok: false, schemaMissing: true, error: updErr.message };
    return { ok: false, error: updErr.message };
  }

  // Restore stock ONCE only if this request actually transitioned the order into "annulee"
  if (isCancelling && Array.isArray(updatedRows) && updatedRows.length > 0) {
    const { data: existingRestore } = await supabase
      .from("stock_movements")
      .select("id")
      .eq("reason", "order_cancelled")
      .eq("reference_id", currentOrder.reference)
      .limit(1);

    if (!existingRestore || existingRestore.length === 0) {
      for (const item of currentOrder.items) {
        if (!item.product?.id) continue;
        await adjustStockInSupabase(
          item.product.id,
          Math.max(1, item.quantity),
          "order_cancelled",
          currentOrder.reference,
          `Annulation commande ${currentOrder.reference}`,
          params.changedBy ?? "admin"
        );
      }
    }
  }

  const { data: refreshed } = await supabase
    .from("admin_orders")
    .select("*")
    .eq("id", params.orderId)
    .maybeSingle();

  return {
    ok: true,
    order: refreshed ? rowToOrder(refreshed as Record<string, unknown>) : undefined,
  };
}

export async function adjustStockInSupabase(
  productId: string,
  delta: number,
  reason: "order_created" | "order_cancelled" | "manual_adjustment" | "restock" | "initial",
  referenceId?: string,
  note?: string,
  actor = "admin"
): Promise<{
  ok: boolean;
  newQuantity?: number;
  schemaMissing?: boolean;
  error?: string;
}> {
  const supabase = getSupabaseAdminClient();
  if (!supabase) return { ok: false, error: "Supabase non configuré." };

  const { data: rpcQty, error: rpcErr } = await supabase.rpc(
    "rpc_adjust_product_stock",
    {
      p_product_id: productId,
      p_delta: delta,
      p_reason: reason,
      p_reference_id: referenceId ?? null,
      p_note: note ?? null,
      p_actor: actor,
    }
  );

  if (!rpcErr && typeof rpcQty === "number") {
    return { ok: true, newQuantity: rpcQty };
  }

  if (rpcErr?.message?.toLowerCase().includes("stock insuffisant")) {
    return { ok: false, error: rpcErr.message };
  }

  // Fallback atomic-like update with non-negative guard
  const { data: prodRow, error: prodErr } = await supabase
    .from("admin_products")
    .select("stock_quantity")
    .eq("id", productId)
    .maybeSingle();

  if (prodErr) {
    if (isSchemaMissingError(prodErr)) return { ok: false, schemaMissing: true, error: prodErr.message };
    return { ok: false, error: prodErr.message };
  }
  if (!prodRow) return { ok: false, error: `Produit introuvable : ${productId}` };

  const prevQty = Number((prodRow as { stock_quantity: number }).stock_quantity ?? 0);
  const nextQty = prevQty + delta;
  if (nextQty < 0) {
    return {
      ok: false,
      error: `Stock négatif interdit (disponible : ${prevQty}, demandé : ${Math.abs(delta)}).`,
    };
  }

  const { error: updErr } = await supabase
    .from("admin_products")
    .update({
      stock_quantity: nextQty,
      in_stock: nextQty > 0,
      updated_at: new Date().toISOString(),
    })
    .eq("id", productId);

  if (updErr) return { ok: false, error: updErr.message };

  await supabase.from("stock_movements").insert({
    product_id: productId,
    quantity_delta: delta,
    previous_quantity: prevQty,
    new_quantity: nextQty,
    reason,
    reference_id: referenceId ?? null,
    note: note ?? null,
    created_by: actor,
  });

  return { ok: true, newQuantity: nextQty };
}

function adminOrderToTrackedView(o: AdminOrder): TrackedOrderView {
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
}

export async function trackOrderInSupabase(
  reference: string,
  phone: string
): Promise<
  | { status: "ok"; order: TrackedOrderView }
  | { status: "not_found" }
  | { status: "forbidden" }
  | { status: "unavailable" }
> {
  const supabase = getSupabaseAdminClient();
  if (!supabase) return { status: "unavailable" };

  const refUpper = reference.trim().toUpperCase();
  const normalizedPhone = normalizeAlgerianPhone(phone);
  if (!refUpper || normalizedPhone.length < 8) {
    return { status: "forbidden" };
  }

  const { data, error } = await supabase
    .from("admin_orders")
    .select("*")
    .ilike("reference", refUpper)
    .is("deleted_at", null)
    .maybeSingle();

  if (error) {
    if (isSchemaMissingError(error)) return { status: "unavailable" };
    return { status: "unavailable" };
  }

  if (!data) {
    return { status: "not_found" };
  }

  const ord = rowToOrder(data as Record<string, unknown>);
  const orderPhone = normalizeAlgerianPhone(ord.customer?.phone ?? "");

  if (!orderPhone || orderPhone !== normalizedPhone) {
    return { status: "forbidden" };
  }

  const { data: histRows } = await supabase
    .from("order_status_history")
    .select("*")
    .eq("order_id", ord.id)
    .order("changed_at", { ascending: true });

  if (histRows && histRows.length > 0) {
    ord.statusHistory = histRows.map((h) =>
      rowToOrderStatusHistory(h as Record<string, unknown>)
    );
  }

  return { status: "ok", order: adminOrderToTrackedView(ord) };
}

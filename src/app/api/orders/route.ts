import { NextResponse } from "next/server";
import type { ConfirmedOrderRecord } from "@/data/orderConfirmation";
import { WILAYAS_ALGERIE } from "@/data/wilayas";
import {
  insertStorefrontOrderToSupabase,
  normalizeAlgerianPhone,
} from "@/lib/supabase/adminDb";
import {
  saveCustomerProfile,
  verifyCustomerFromRequest,
} from "@/lib/supabase/customerAuth";

export const dynamic = "force-dynamic";

function sanitizeConfirmedOrder(
  raw: ConfirmedOrderRecord & Record<string, unknown>
): { ok: true; record: ConfirmedOrderRecord } | { ok: false; error: string } {
  const reference = String(raw?.reference ?? "").trim();
  const fullName = String(raw?.fullName ?? "").trim();
  const phone = String(raw?.phone ?? "").trim();
  const wilaya = String(raw?.wilaya ?? "").trim();
  const commune = String(raw?.commune ?? "").trim();
  const address = String(raw?.address ?? "").trim();

  if (!reference || reference.length < 4) {
    return { ok: false, error: "Référence de commande invalide." };
  }
  if (fullName.length < 2) {
    return { ok: false, error: "Nom complet du client requis." };
  }

  const normalizedPhone = normalizeAlgerianPhone(phone);
  if (!/^0[2-9][0-9]{7,8}$/.test(normalizedPhone)) {
    return {
      ok: false,
      error: "Numéro de téléphone algérien invalide (ex : 05/06/07xxxxxxxx).",
    };
  }

  const validWilaya =
    wilaya.length >= 2 &&
    WILAYAS_ALGERIE.some(
      (w) =>
        w.toLowerCase() === wilaya.toLowerCase() ||
        w.toLowerCase().includes(wilaya.toLowerCase()) ||
        wilaya.toLowerCase().includes(w.toLowerCase().split(" - ")[1] ?? "")
    );
  if (!validWilaya) {
    return { ok: false, error: "Wilaya invalide." };
  }

  const formula = raw?.formula;
  if (formula !== 1 && formula !== 2 && formula !== 3) {
    return { ok: false, error: "Formule commerciale invalide (1, 2 ou 3)." };
  }

  if (!Array.isArray(raw?.items) || raw.items.length === 0) {
    return { ok: false, error: "Aucun produit dans la commande." };
  }

  const sanitizedItems = raw.items.map((it) => ({
    ...it,
    quantity: Math.max(1, Math.floor(Number(it.quantity) || 1)),
  }));

  const computedSubtotal = sanitizedItems.reduce(
    (sum, item) =>
      sum + Math.max(0, Number(item.product?.priceDA ?? 0)) * item.quantity,
    0
  );
  const totalDA = computedSubtotal > 0 ? computedSubtotal : Math.max(0, Number(raw.totalDA) || 0);

  // Aucune donnée sensible de carte bancaire ou CVV ne doit jamais être conservée
  const safeEdahabia = raw.edahabiaPayer
    ? {
        holderName: String(raw.edahabiaPayer.holderName ?? "").trim(),
        cardLast4: String(raw.edahabiaPayer.cardLast4 ?? "").replace(/\D/g, "").slice(-4),
        phone: String(raw.edahabiaPayer.phone ?? "").trim(),
        transactionRef: String(raw.edahabiaPayer.transactionRef ?? "").trim(),
      }
    : undefined;

  const safeRecord: ConfirmedOrderRecord = {
    reference,
    createdAtISO: raw.createdAtISO || new Date().toISOString(),
    formula,
    fullName,
    phone,
    email:
      typeof raw.email === "string" && raw.email.trim()
        ? raw.email.trim()
        : undefined,
    saveToAccount: Boolean(raw.saveToAccount),
    wilaya,
    commune,
    address,
    instructions: String(raw.instructions ?? ""),
    items: sanitizedItems,
    totalDA,
    currency: raw.currency === "EUR" ? "EUR" : "DZD",
    totalEUR: typeof raw.totalEUR === "number" ? raw.totalEUR : undefined,
    advanceDA:
      typeof raw.advanceDA === "number"
        ? Math.max(0, Math.min(totalDA, raw.advanceDA))
        : undefined,
    restDA:
      typeof raw.restDA === "number"
        ? Math.max(0, Math.min(totalDA, raw.restDA))
        : undefined,
    advanceEUR: typeof raw.advanceEUR === "number" ? raw.advanceEUR : undefined,
    restEUR: typeof raw.restEUR === "number" ? raw.restEUR : undefined,
    dueDateLabel: raw.dueDateLabel,
    cashPaymentMethod: raw.cashPaymentMethod,
    advancePaymentMethod: raw.advancePaymentMethod,
    balanceMethod: raw.balanceMethod,
    baridimobRef: raw.baridimobRef,
    receiptFileName: raw.receiptFileName ?? null,
    baridimobPayer: raw.baridimobPayer,
    edahabiaPayer: safeEdahabia,
    internationalPayer: raw.internationalPayer,
    preferredInstallmentChannel: raw.preferredInstallmentChannel,
  };

  return { ok: true, record: safeRecord };
}

export async function POST(request: Request) {
  try {
    const raw = (await request.json()) as ConfirmedOrderRecord &
      Record<string, unknown>;
    const validation = sanitizeConfirmedOrder(raw);
    if (!validation.ok) {
      return NextResponse.json(
        { ok: false, error: validation.error },
        { status: 400 }
      );
    }

    // Vérifie si le client est authentifié via Supabase Auth (optionnel : invité autorisé)
    const customerSession = await verifyCustomerFromRequest(request);
    if (customerSession?.user.email && !validation.record.email) {
      validation.record.email = customerSession.user.email;
    }

    const result = await insertStorefrontOrderToSupabase(
      validation.record,
      customerSession?.user
    );
    if (!result.ok && result.insufficientStock) {
      return NextResponse.json(
        { ok: false, error: result.insufficientStock },
        { status: 409 }
      );
    }

    if (!result.ok) {
      if (result.schemaMissing) {
        console.error(
          "[POST /api/orders] Base de données Supabase indisponible ou schéma non appliqué:",
          result.error
        );
        return NextResponse.json(
          {
            ok: false,
            schemaMissing: true,
            error:
              "Le service d'enregistrement des commandes est temporairement indisponible. Veuillez réessayer dans quelques instants ou nous contacter sur WhatsApp.",
          },
          { status: 503 }
        );
      }
      return NextResponse.json(
        {
          ok: false,
          error: result.error || "Impossible d'enregistrer la commande.",
        },
        { status: 400 }
      );
    }

    // Met à jour le profil du client connecté si demandé (sans bloquer la commande)
    if (customerSession && validation.record.saveToAccount) {
      saveCustomerProfile(customerSession, {
        fullName: validation.record.fullName,
        phone: validation.record.phone,
        wilaya: validation.record.wilaya,
        commune: validation.record.commune,
        address: validation.record.address,
        instructions: validation.record.instructions,
      }).catch(() => {});
    }

    return NextResponse.json(
      {
        ok: true,
        orderId: result.order?.id,
        reference: result.order?.reference ?? validation.record.reference,
        totalDA: result.order?.totalDA ?? validation.record.totalDA,
        duplicate: Boolean(result.duplicate),
        order: result.order,
      },
      { status: 200 }
    );
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Erreur serveur" },
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";
import {
  requireAdminSession,
  unauthorizedAdminResponse,
} from "@/lib/admin/serverAuth";
import { recordPaymentInSupabase } from "@/lib/supabase/adminDb";

export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireAdminSession(request);
  if (!session) return unauthorizedAdminResponse();

  try {
    const { id: orderId } = await context.params;
    const body = (await request.json()) as {
      amount?: number;
      currency?: "DZD" | "EUR";
      paymentMethod?: string;
      transactionRef?: string;
      receiptUrl?: string | null;
      status?: "en_attente" | "valide" | "refuse" | "rembourse";
      notes?: string;
    };

    const amount = Number(body?.amount);
    if (!orderId || !Number.isFinite(amount) || amount < 0) {
      return NextResponse.json(
        { ok: false, error: "Montant ou identifiant de commande invalide." },
        { status: 400 }
      );
    }

    const allowedMethods = new Set([
      "cod",
      "baridimob",
      "ccp",
      "edahabia",
      "visa",
      "paypal",
      "card",
      "store",
    ]);
    const method = String(body.paymentMethod || "cod");
    if (!allowedMethods.has(method)) {
      return NextResponse.json(
        { ok: false, error: "Mode de paiement non supporté." },
        { status: 400 }
      );
    }

    const res = await recordPaymentInSupabase({
      orderId,
      amount,
      currency: body.currency === "EUR" ? "EUR" : "DZD",
      paymentMethod: method,
      transactionRef: body.transactionRef?.trim() || undefined,
      receiptUrl: body.receiptUrl ?? null,
      status: body.status ?? "valide",
      notes: body.notes?.trim() || undefined,
    });

    if (!res.ok) {
      return NextResponse.json(
        { ok: false, schemaMissing: res.schemaMissing, error: res.error },
        { status: res.schemaMissing ? 200 : 400 }
      );
    }

    return NextResponse.json({ ok: true, order: res.order });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Erreur d'enregistrement du paiement.",
      },
      { status: 500 }
    );
  }
}

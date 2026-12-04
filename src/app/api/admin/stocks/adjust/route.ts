import { NextResponse } from "next/server";
import {
  requireAdminSession,
  unauthorizedAdminResponse,
} from "@/lib/admin/serverAuth";
import { adjustStockInSupabase } from "@/lib/supabase/adminDb";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const session = await requireAdminSession(request);
  if (!session) return unauthorizedAdminResponse();

  try {
    const body = (await request.json()) as {
      productId?: string;
      delta?: number;
      reason?: "manual_adjustment" | "restock" | "order_created" | "order_cancelled";
      note?: string;
    };

    const productId = body?.productId?.trim();
    const delta = Number(body?.delta);
    if (!productId || !Number.isInteger(delta)) {
      return NextResponse.json(
        { ok: false, error: "productId et delta entier requis." },
        { status: 400 }
      );
    }

    const res = await adjustStockInSupabase(
      productId,
      delta,
      body.reason ?? (delta > 0 ? "restock" : "manual_adjustment"),
      undefined,
      body.note?.trim() || undefined,
      session.email
    );

    if (!res.ok) {
      return NextResponse.json(
        { ok: false, schemaMissing: res.schemaMissing, error: res.error },
        { status: res.schemaMissing ? 200 : 400 }
      );
    }

    return NextResponse.json({ ok: true, newQuantity: res.newQuantity });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Erreur de mise à jour du stock.",
      },
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";
import {
  requireAdminSession,
  unauthorizedAdminResponse,
} from "@/lib/admin/serverAuth";
import type { AdminOrderStatus } from "@/lib/admin/types";
import { updateOrderStatusInSupabase } from "@/lib/supabase/adminDb";

export const dynamic = "force-dynamic";

const ALLOWED_STATUSES: ReadonlySet<AdminOrderStatus> = new Set([
  "en_attente",
  "confirmee",
  "en_preparation",
  "expediee",
  "livree",
  "annulee",
]);

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireAdminSession(request);
  if (!session) return unauthorizedAdminResponse();

  try {
    const { id: orderId } = await context.params;
    const body = (await request.json()) as {
      status?: AdminOrderStatus;
      note?: string;
    };

    if (!orderId || !body?.status || !ALLOWED_STATUSES.has(body.status)) {
      return NextResponse.json(
        { ok: false, error: "Statut de commande invalide." },
        { status: 400 }
      );
    }

    const res = await updateOrderStatusInSupabase({
      orderId,
      nextStatus: body.status,
      note: body.note?.trim() || undefined,
      changedBy: session.email,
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
        error: err instanceof Error ? err.message : "Erreur de mise à jour du statut.",
      },
      { status: 500 }
    );
  }
}

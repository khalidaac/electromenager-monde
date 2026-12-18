import { NextResponse } from "next/server";
import { requireAdminSession, unauthorizedAdminResponse } from "@/lib/admin/serverAuth";
import type { AdminPromotion } from "@/lib/admin/types";
import {
  deletePromotionInSupabase,
  upsertPromotionInSupabase,
} from "@/lib/supabase/adminCrud";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireAdminSession(request);
  if (!session) return unauthorizedAdminResponse();

  try {
    const { id } = await context.params;
    const body = (await request.json()) as AdminPromotion;
    const res = await upsertPromotionInSupabase({ ...body, id });
    if (!res.ok) {
      return NextResponse.json(res, { status: res.schemaMissing ? 200 : 400 });
    }
    return NextResponse.json({ ok: true, promotion: res.data });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Erreur serveur." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireAdminSession(request);
  if (!session) return unauthorizedAdminResponse();

  const { id } = await context.params;
  const res = await deletePromotionInSupabase(id);
  if (!res.ok) {
    return NextResponse.json(res, { status: res.schemaMissing ? 200 : 400 });
  }
  return NextResponse.json({ ok: true, ...res.data });
}

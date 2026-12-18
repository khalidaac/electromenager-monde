import { NextResponse } from "next/server";
import { requireAdminSession, unauthorizedAdminResponse } from "@/lib/admin/serverAuth";
import type { AdminCategory } from "@/lib/admin/types";
import {
  deleteCategoryInSupabase,
  upsertCategoryInSupabase,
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
    const body = (await request.json()) as AdminCategory;
    const res = await upsertCategoryInSupabase({ ...body, id });
    if (!res.ok) {
      return NextResponse.json(res, { status: res.schemaMissing ? 200 : 400 });
    }
    return NextResponse.json({ ok: true, category: res.data });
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
  const res = await deleteCategoryInSupabase(id);
  if (!res.ok) {
    return NextResponse.json(res, { status: res.schemaMissing ? 200 : 400 });
  }
  return NextResponse.json({ ok: true, ...res.data });
}

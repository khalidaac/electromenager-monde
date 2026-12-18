import { NextResponse } from "next/server";
import { requireAdminSession, unauthorizedAdminResponse } from "@/lib/admin/serverAuth";
import type { AdminProduct } from "@/lib/admin/types";
import {
  deleteProductInSupabase,
  upsertProductInSupabase,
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
    const body = (await request.json()) as AdminProduct;
    if (!id || !body?.name) {
      return NextResponse.json(
        { ok: false, error: "Identifiant ou données produit invalides." },
        { status: 400 }
      );
    }
    const res = await upsertProductInSupabase({ ...body, id });
    if (!res.ok) {
      return NextResponse.json(res, { status: res.schemaMissing ? 200 : 400 });
    }
    return NextResponse.json({ ok: true, product: res.data });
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
  if (!id) {
    return NextResponse.json({ ok: false, error: "Identifiant requis." }, { status: 400 });
  }
  const res = await deleteProductInSupabase(id);
  if (!res.ok) {
    return NextResponse.json(res, { status: res.schemaMissing ? 200 : 400 });
  }
  return NextResponse.json({ ok: true, ...res.data });
}

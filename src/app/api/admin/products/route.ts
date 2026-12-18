import { NextResponse } from "next/server";
import { requireAdminSession, unauthorizedAdminResponse } from "@/lib/admin/serverAuth";
import type { AdminProduct } from "@/lib/admin/types";
import {
  listProductsFromSupabase,
  upsertProductInSupabase,
} from "@/lib/supabase/adminCrud";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = await requireAdminSession(request);
  if (!session) return unauthorizedAdminResponse();

  const res = await listProductsFromSupabase();
  if (!res.ok) {
    return NextResponse.json(res, { status: res.schemaMissing ? 200 : 500 });
  }
  return NextResponse.json({ ok: true, products: res.data });
}

export async function POST(request: Request) {
  const session = await requireAdminSession(request);
  if (!session) return unauthorizedAdminResponse();

  try {
    const body = (await request.json()) as AdminProduct;
    if (!body?.id || !body?.name || !body?.slug) {
      return NextResponse.json(
        { ok: false, error: "Champs produit requis manquants (id, slug, name)." },
        { status: 400 }
      );
    }
    const res = await upsertProductInSupabase(body);
    if (!res.ok) {
      return NextResponse.json(res, { status: res.schemaMissing ? 200 : 400 });
    }
    return NextResponse.json({ ok: true, product: res.data }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Erreur serveur." },
      { status: 500 }
    );
  }
}

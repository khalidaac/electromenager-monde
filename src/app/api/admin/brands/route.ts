import { NextResponse } from "next/server";
import { requireAdminSession, unauthorizedAdminResponse } from "@/lib/admin/serverAuth";
import type { AdminBrand } from "@/lib/admin/types";
import {
  listBrandsFromSupabase,
  upsertBrandInSupabase,
} from "@/lib/supabase/adminCrud";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = await requireAdminSession(request);
  if (!session) return unauthorizedAdminResponse();

  const res = await listBrandsFromSupabase();
  if (!res.ok) {
    return NextResponse.json(res, { status: res.schemaMissing ? 200 : 500 });
  }
  return NextResponse.json({ ok: true, brands: res.data });
}

export async function POST(request: Request) {
  const session = await requireAdminSession(request);
  if (!session) return unauthorizedAdminResponse();

  try {
    const body = (await request.json()) as AdminBrand;
    if (!body?.id || !body?.slug || !body?.displayName) {
      return NextResponse.json(
        { ok: false, error: "Champs marque requis manquants." },
        { status: 400 }
      );
    }
    const res = await upsertBrandInSupabase(body);
    if (!res.ok) {
      return NextResponse.json(res, { status: res.schemaMissing ? 200 : 400 });
    }
    return NextResponse.json({ ok: true, brand: res.data }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Erreur serveur." },
      { status: 500 }
    );
  }
}

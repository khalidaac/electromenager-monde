import { NextResponse } from "next/server";
import { requireAdminSession, unauthorizedAdminResponse } from "@/lib/admin/serverAuth";
import type { AdminPromotion } from "@/lib/admin/types";
import {
  listPromotionsFromSupabase,
  upsertPromotionInSupabase,
} from "@/lib/supabase/adminCrud";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = await requireAdminSession(request);
  if (!session) return unauthorizedAdminResponse();

  const res = await listPromotionsFromSupabase();
  if (!res.ok) {
    return NextResponse.json(res, { status: res.schemaMissing ? 200 : 500 });
  }
  return NextResponse.json({ ok: true, promotions: res.data });
}

export async function POST(request: Request) {
  const session = await requireAdminSession(request);
  if (!session) return unauthorizedAdminResponse();

  try {
    const body = (await request.json()) as AdminPromotion;
    if (!body?.id || !body?.slug || !body?.title) {
      return NextResponse.json(
        { ok: false, error: "Champs promotion requis manquants." },
        { status: 400 }
      );
    }
    const res = await upsertPromotionInSupabase(body);
    if (!res.ok) {
      return NextResponse.json(res, { status: res.schemaMissing ? 200 : 400 });
    }
    return NextResponse.json({ ok: true, promotion: res.data }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Erreur serveur." },
      { status: 500 }
    );
  }
}

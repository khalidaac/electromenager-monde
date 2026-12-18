import { NextResponse } from "next/server";
import { requireAdminSession, unauthorizedAdminResponse } from "@/lib/admin/serverAuth";
import { listStockMovementsFromSupabase } from "@/lib/supabase/adminCrud";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = await requireAdminSession(request);
  if (!session) return unauthorizedAdminResponse();

  const url = new URL(request.url);
  const productId = url.searchParams.get("productId")?.trim() || undefined;
  const limitRaw = Number(url.searchParams.get("limit") || 100);
  const limit = Number.isFinite(limitRaw) ? limitRaw : 100;

  const res = await listStockMovementsFromSupabase(productId, limit);
  if (!res.ok) {
    return NextResponse.json(res, { status: res.schemaMissing ? 200 : 500 });
  }
  return NextResponse.json({ ok: true, movements: res.data });
}

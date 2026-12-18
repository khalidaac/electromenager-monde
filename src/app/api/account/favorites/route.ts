import { NextResponse } from "next/server";
import { verifyCustomerFromRequest } from "@/lib/supabase/customerAuth";
import { getSupabaseUserClient } from "@/lib/supabase/server";
import { isSchemaMissingError } from "@/lib/supabase/adminDb";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = await verifyCustomerFromRequest(request);
  if (!session) {
    return NextResponse.json({ ok: false, error: "Non authentifié." }, { status: 401 });
  }

  const supabase = getSupabaseUserClient(session.accessToken);
  if (!supabase) {
    return NextResponse.json({ ok: false, error: "Supabase non configuré." }, { status: 500 });
  }

  const { data, error } = await supabase
    .from("customer_favorites")
    .select("product_id")
    .eq("user_id", session.user.id)
    .order("created_at", { ascending: false });

  if (error) {
    if (isSchemaMissingError(error)) {
      return NextResponse.json({ ok: false, schemaMissing: true, favorites: [] });
    }
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }

  const favorites = (data ?? []).map((r) =>
    String((r as { product_id: unknown }).product_id)
  );
  return NextResponse.json({ ok: true, favorites });
}

export async function PUT(request: Request) {
  const session = await verifyCustomerFromRequest(request);
  if (!session) {
    return NextResponse.json({ ok: false, error: "Non authentifié." }, { status: 401 });
  }

  const supabase = getSupabaseUserClient(session.accessToken);
  if (!supabase) {
    return NextResponse.json({ ok: false, error: "Supabase non configuré." }, { status: 500 });
  }

  try {
    const body = (await request.json().catch(() => ({}))) as { favorites?: string[] };
    const favorites = Array.isArray(body.favorites)
      ? Array.from(new Set(body.favorites.map((id) => String(id).trim()).filter(Boolean)))
      : [];

    const { error: delErr } = await supabase
      .from("customer_favorites")
      .delete()
      .eq("user_id", session.user.id);

    if (delErr) {
      if (isSchemaMissingError(delErr)) {
        return NextResponse.json({ ok: false, schemaMissing: true });
      }
      return NextResponse.json({ ok: false, error: delErr.message }, { status: 500 });
    }

    if (favorites.length > 0) {
      const rows = favorites.map((product_id) => ({
        user_id: session.user.id,
        product_id,
      }));
      const { error: insErr } = await supabase
        .from("customer_favorites")
        .upsert(rows, { onConflict: "user_id,product_id" });
      if (insErr) {
        return NextResponse.json({ ok: false, error: insErr.message }, { status: 500 });
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Erreur serveur." },
      { status: 500 }
    );
  }
}

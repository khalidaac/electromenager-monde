import { NextResponse } from "next/server";
import { verifyCustomerFromRequest } from "@/lib/supabase/customerAuth";
import { getSupabaseUserClient } from "@/lib/supabase/server";
import { isSchemaMissingError } from "@/lib/supabase/adminDb";
import type { CartItem, Product, PurchaseFormula } from "@/types/ecommerce";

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
    .from("customer_cart_items")
    .select("*")
    .eq("user_id", session.user.id)
    .order("updated_at", { ascending: false });

  if (error) {
    if (isSchemaMissingError(error)) {
      return NextResponse.json({ ok: false, schemaMissing: true, items: [] });
    }
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }

  const items: CartItem[] = [];
  for (const row of data ?? []) {
    const r = row as Record<string, unknown>;
    const snapshot = r.product_snapshot as Product | undefined;
    if (!snapshot?.id) continue;
    const item: CartItem = {
      product: snapshot,
      quantity: Math.max(1, Number(r.quantity ?? 1)),
      formula: ([1, 2, 3].includes(Number(r.formula))
        ? Number(r.formula)
        : 1) as PurchaseFormula,
    };
    if (r.selected_color) {
      item.selectedColor = String(r.selected_color);
    }
    items.push(item);
  }

  return NextResponse.json({ ok: true, items });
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
    const body = (await request.json().catch(() => ({}))) as { items?: CartItem[] };
    const items = Array.isArray(body.items) ? body.items : [];

    const { error: delErr } = await supabase
      .from("customer_cart_items")
      .delete()
      .eq("user_id", session.user.id);

    if (delErr) {
      if (isSchemaMissingError(delErr)) {
        return NextResponse.json({ ok: false, schemaMissing: true });
      }
      return NextResponse.json({ ok: false, error: delErr.message }, { status: 500 });
    }

    if (items.length > 0) {
      const rows = items
        .filter((it) => it?.product?.id)
        .map((it) => ({
          user_id: session.user.id,
          product_id: it.product.id,
          formula: [1, 2, 3].includes(Number(it.formula)) ? Number(it.formula) : 1,
          selected_color: it.selectedColor ?? "",
          quantity: Math.max(1, Math.floor(Number(it.quantity) || 1)),
          product_snapshot: it.product,
        }));

      if (rows.length > 0) {
        const { error: insErr } = await supabase
          .from("customer_cart_items")
          .upsert(rows, { onConflict: "user_id,product_id,formula,selected_color" });
        if (insErr) {
          return NextResponse.json({ ok: false, error: insErr.message }, { status: 500 });
        }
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

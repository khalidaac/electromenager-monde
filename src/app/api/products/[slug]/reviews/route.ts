import { NextResponse } from "next/server";
import { isSchemaMissingError } from "@/lib/supabase/adminDb";
import { verifyCustomerFromRequest } from "@/lib/supabase/customerAuth";
import { getSupabaseAdminClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json({ ok: false, reviews: [], unconfigured: true });
  }

  const { data, error } = await supabase
    .from("product_reviews")
    .select("id,product_slug,author_name,rating,comment,verified_purchase,created_at")
    .eq("product_slug", slug)
    .eq("approved", true)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    if (isSchemaMissingError(error)) {
      return NextResponse.json({ ok: false, schemaMissing: true, reviews: [] });
    }
    return NextResponse.json({ ok: false, error: error.message, reviews: [] }, { status: 500 });
  }

  return NextResponse.json({ ok: true, reviews: data ?? [] });
}

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json(
      { ok: false, error: "Base de données non configurée." },
      { status: 503 }
    );
  }

  try {
    const body = (await request.json().catch(() => ({}))) as {
      authorName?: string;
      rating?: number;
      comment?: string;
    };

    const authorName = String(body.authorName ?? "").trim();
    const rating = Math.round(Number(body.rating));
    const comment = String(body.comment ?? "").trim();

    if (authorName.length < 2) {
      return NextResponse.json(
        { ok: false, error: "Veuillez renseigner votre nom (2 caractères minimum)." },
        { status: 400 }
      );
    }
    if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
      return NextResponse.json(
        { ok: false, error: "La note doit être comprise entre 1 et 5." },
        { status: 400 }
      );
    }
    if (comment.length < 5) {
      return NextResponse.json(
        { ok: false, error: "Veuillez écrire un avis d'au moins 5 caractères." },
        { status: 400 }
      );
    }

    const session = await verifyCustomerFromRequest(request);
    const { data: prodRow } = await supabase
      .from("admin_products")
      .select("id")
      .eq("slug", slug)
      .maybeSingle();

    const { data, error } = await supabase
      .from("product_reviews")
      .insert({
        product_id: prodRow ? String((prodRow as { id: string }).id) : null,
        product_slug: slug,
        user_id: session?.user?.id ?? null,
        author_name: authorName,
        rating,
        comment,
        verified_purchase: Boolean(session?.user?.id),
        approved: true,
      })
      .select("id,product_slug,author_name,rating,comment,verified_purchase,created_at")
      .single();

    if (error) {
      if (isSchemaMissingError(error)) {
        return NextResponse.json({ ok: false, schemaMissing: true, error: error.message });
      }
      return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
    }

    return NextResponse.json({ ok: true, review: data }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Erreur serveur." },
      { status: 500 }
    );
  }
}

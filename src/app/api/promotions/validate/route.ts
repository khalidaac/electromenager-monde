import { NextResponse } from "next/server";
import { isSchemaMissingError } from "@/lib/supabase/adminDb";
import { getSupabaseAdminClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json(
      { ok: false, valid: false, error: "Base de données non configurée." },
      { status: 503 }
    );
  }

  try {
    const body = (await request.json().catch(() => ({}))) as {
      code?: string;
      subtotalDA?: number;
    };
    const code = String(body.code ?? "").trim().toUpperCase();
    const subtotalDA = Math.max(0, Number(body.subtotalDA ?? 0));

    if (!code) {
      return NextResponse.json(
        { ok: false, valid: false, error: "Code promotionnel requis." },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("admin_promotions")
      .select("*")
      .ilike("code", code)
      .eq("active", true)
      .is("deleted_at", null)
      .maybeSingle();

    if (error) {
      if (isSchemaMissingError(error)) {
        return NextResponse.json({ ok: false, valid: false, schemaMissing: true });
      }
      return NextResponse.json({ ok: false, valid: false, error: error.message }, { status: 500 });
    }

    if (!data) {
      return NextResponse.json(
        { ok: true, valid: false, error: "Code promotionnel invalide ou expiré." },
        { status: 404 }
      );
    }

    const row = data as Record<string, unknown>;
    const today = new Date().toISOString().slice(0, 10);
    const startsAt = String(row.starts_at ?? "");
    const endsAt = String(row.ends_at ?? "");
    if ((startsAt && today < startsAt) || (endsAt && today > endsAt)) {
      return NextResponse.json(
        { ok: true, valid: false, error: "Cette offre promotionnelle n'est plus en cours." },
        { status: 400 }
      );
    }

    const discountType = row.discount_type === "fixed" ? "fixed" : "percent";
    const discountValue = Number(row.discount_value ?? row.discount_percent ?? 0);
    const discountDA =
      discountType === "fixed"
        ? Math.min(subtotalDA || discountValue, discountValue)
        : Math.round((subtotalDA * discountValue) / 100);

    return NextResponse.json({
      ok: true,
      valid: true,
      promotion: {
        id: String(row.id),
        title: String(row.title),
        code: String(row.code ?? code),
        discountType,
        discountValue,
        discountDA,
      },
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, valid: false, error: err instanceof Error ? err.message : "Erreur serveur." },
      { status: 500 }
    );
  }
}

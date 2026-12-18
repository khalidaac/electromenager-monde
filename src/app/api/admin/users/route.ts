import { NextResponse } from "next/server";
import { requireAdminSession, unauthorizedAdminResponse } from "@/lib/admin/serverAuth";
import { isSchemaMissingError } from "@/lib/supabase/adminDb";
import { getSupabaseAdminClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const ALLOWED_ROLES = new Set(["super_admin", "admin", "manager"]);

export async function GET(request: Request) {
  const session = await requireAdminSession(request);
  if (!session) return unauthorizedAdminResponse();

  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json({ ok: false, error: "Supabase non configuré." }, { status: 503 });
  }

  const { data, error } = await supabase
    .from("admin_users")
    .select("id,auth_user_id,email,full_name,role,active,created_at,updated_at")
    .order("created_at", { ascending: true });

  if (error) {
    return NextResponse.json(
      { ok: false, schemaMissing: isSchemaMissingError(error), error: error.message },
      { status: isSchemaMissingError(error) ? 200 : 500 }
    );
  }
  return NextResponse.json({ ok: true, users: data ?? [] });
}

export async function POST(request: Request) {
  const session = await requireAdminSession(request);
  if (!session) return unauthorizedAdminResponse();

  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json({ ok: false, error: "Supabase non configuré." }, { status: 503 });
  }

  try {
    const body = (await request.json().catch(() => ({}))) as {
      email?: string;
      fullName?: string;
      role?: string;
      active?: boolean;
    };
    const email = String(body.email ?? "").trim().toLowerCase();
    const fullName = String(body.fullName ?? "").trim();
    const role = ALLOWED_ROLES.has(String(body.role)) ? String(body.role) : "admin";

    if (!email || !email.includes("@") || fullName.length < 2) {
      return NextResponse.json(
        { ok: false, error: "Email valide et nom complet requis." },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("admin_users")
      .upsert(
        {
          email,
          full_name: fullName,
          role,
          active: body.active !== false,
        },
        { onConflict: "email" }
      )
      .select("id,auth_user_id,email,full_name,role,active,created_at,updated_at")
      .single();

    if (error) {
      return NextResponse.json(
        { ok: false, schemaMissing: isSchemaMissingError(error), error: error.message },
        { status: isSchemaMissingError(error) ? 200 : 400 }
      );
    }
    return NextResponse.json({ ok: true, user: data }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Erreur serveur." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const session = await requireAdminSession(request);
  if (!session) return unauthorizedAdminResponse();

  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json({ ok: false, error: "Supabase non configuré." }, { status: 503 });
  }

  try {
    const body = (await request.json().catch(() => ({}))) as {
      id?: string;
      fullName?: string;
      role?: string;
      active?: boolean;
    };
    const id = String(body.id ?? "").trim();
    if (!id) {
      return NextResponse.json({ ok: false, error: "Identifiant admin requis." }, { status: 400 });
    }

    const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (body.fullName !== undefined) patch.full_name = String(body.fullName).trim();
    if (body.role !== undefined && ALLOWED_ROLES.has(body.role)) patch.role = body.role;
    if (body.active !== undefined) patch.active = Boolean(body.active);

    const { data, error } = await supabase
      .from("admin_users")
      .update(patch)
      .eq("id", id)
      .select("id,auth_user_id,email,full_name,role,active,created_at,updated_at")
      .single();

    if (error) {
      return NextResponse.json(
        { ok: false, schemaMissing: isSchemaMissingError(error), error: error.message },
        { status: isSchemaMissingError(error) ? 200 : 400 }
      );
    }
    return NextResponse.json({ ok: true, user: data });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Erreur serveur." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const session = await requireAdminSession(request);
  if (!session) return unauthorizedAdminResponse();

  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json({ ok: false, error: "Supabase non configuré." }, { status: 503 });
  }

  const url = new URL(request.url);
  const id = url.searchParams.get("id")?.trim();
  if (!id) {
    return NextResponse.json({ ok: false, error: "Paramètre id requis." }, { status: 400 });
  }

  // Empêche de supprimer son propre compte administrateur actif
  const { data: target } = await supabase
    .from("admin_users")
    .select("email")
    .eq("id", id)
    .maybeSingle();
  if (
    target &&
    String((target as { email: string }).email).toLowerCase() ===
      session.email.toLowerCase()
  ) {
    return NextResponse.json(
      { ok: false, error: "Impossible de supprimer votre propre compte administrateur." },
      { status: 400 }
    );
  }

  const { error } = await supabase.from("admin_users").delete().eq("id", id);
  if (error) {
    return NextResponse.json(
      { ok: false, schemaMissing: isSchemaMissingError(error), error: error.message },
      { status: isSchemaMissingError(error) ? 200 : 400 }
    );
  }
  return NextResponse.json({ ok: true, id });
}

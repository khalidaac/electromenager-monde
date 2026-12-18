import { NextResponse } from "next/server";
import { requireAdminSession, unauthorizedAdminResponse } from "@/lib/admin/serverAuth";
import { isSchemaMissingError } from "@/lib/supabase/adminDb";
import { getSupabaseAdminClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireAdminSession(request);
  if (!session) return unauthorizedAdminResponse();

  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json({ ok: false, error: "Supabase non configuré." }, { status: 503 });
  }

  try {
    const { id } = await context.params;
    const body = (await request.json().catch(() => ({}))) as { notes?: string };
    const { error } = await supabase
      .from("admin_orders")
      .update({
        notes: String(body.notes ?? ""),
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);

    if (error) {
      return NextResponse.json(
        { ok: false, schemaMissing: isSchemaMissingError(error), error: error.message },
        { status: isSchemaMissingError(error) ? 200 : 400 }
      );
    }
    return NextResponse.json({ ok: true, id });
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

  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json({ ok: false, error: "Supabase non configuré." }, { status: 503 });
  }

  const { id } = await context.params;
  // Soft-delete préservant l'intégrité référentielle (order_items, payments, order_status_history)
  const { error } = await supabase
    .from("admin_orders")
    .update({
      deleted_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) {
    return NextResponse.json(
      { ok: false, schemaMissing: isSchemaMissingError(error), error: error.message },
      { status: isSchemaMissingError(error) ? 200 : 400 }
    );
  }
  return NextResponse.json({ ok: true, id, softDeleted: true });
}

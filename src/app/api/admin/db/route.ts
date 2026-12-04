import { NextResponse } from "next/server";
import {
  fetchSnapshotFromSupabase,
  upsertSnapshotToSupabase,
} from "@/lib/supabase/adminDb";
import { createInitialAdminSnapshot } from "@/lib/admin/seed";
import {
  requireAdminSession,
  unauthorizedAdminResponse,
} from "@/lib/admin/serverAuth";
import type { AdminDatabaseSnapshot } from "@/lib/admin/types";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = await requireAdminSession(request);
  if (!session) return unauthorizedAdminResponse();

  const result = await fetchSnapshotFromSupabase();
  if (result.status === "ok") {
    return NextResponse.json({
      connected: true,
      seeded: result.seeded,
      snapshot: result.snapshot,
    });
  }
  if (result.status === "schema_missing") {
    return NextResponse.json({
      connected: false,
      schemaMissing: true,
      message:
        "Tables Supabase introuvables. Exécutez supabase/schema.sql dans le SQL Editor de Supabase.",
    });
  }
  if (result.status === "unconfigured") {
    return NextResponse.json({
      connected: false,
      unconfigured: true,
    });
  }
  return NextResponse.json(
    { connected: false, error: result.error },
    { status: 500 }
  );
}

export async function PUT(request: Request) {
  const session = await requireAdminSession(request);
  if (!session) return unauthorizedAdminResponse();

  try {
    const body = (await request.json()) as { snapshot?: AdminDatabaseSnapshot };
    if (!body?.snapshot || !Array.isArray(body.snapshot.products)) {
      return NextResponse.json(
        { error: "Payload snapshot invalide." },
        { status: 400 }
      );
    }
    const res = await upsertSnapshotToSupabase(body.snapshot, true);
    if (!res.ok) {
      return NextResponse.json(
        { connected: false, schemaMissing: res.schemaMissing, error: res.error },
        { status: res.schemaMissing ? 200 : 500 }
      );
    }
    return NextResponse.json({ connected: true, ok: true });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Erreur de sauvegarde Supabase.",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const session = await requireAdminSession(request);
  if (!session) return unauthorizedAdminResponse();

  try {
    const body = (await request.json()) as { action?: string };
    if (body?.action === "reset") {
      const fresh = createInitialAdminSnapshot();
      const res = await upsertSnapshotToSupabase(fresh, true);
      if (!res.ok) {
        return NextResponse.json(
          { connected: false, schemaMissing: res.schemaMissing, error: res.error },
          { status: res.schemaMissing ? 200 : 500 }
        );
      }
      return NextResponse.json({ connected: true, snapshot: fresh });
    }
    return NextResponse.json({ error: "Action inconnue." }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Erreur Supabase." },
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";
import {
  attachAdminCookie,
  authenticateAdminCredentials,
  clearAdminCookie,
  requireAdminSession,
} from "@/lib/admin/serverAuth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = await requireAdminSession(request);
  if (!session) {
    return NextResponse.json({ authenticated: false, session: null }, { status: 401 });
  }
  return NextResponse.json({ authenticated: true, session });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      email?: string;
      password?: string;
      demo?: boolean;
    };

    const allowDemo =
      process.env.NODE_ENV !== "production" ||
      process.env.ADMIN_ALLOW_DEMO_LOGIN === "true";

    if (body.demo && !allowDemo) {
      return NextResponse.json(
        { ok: false, error: "Connexion démonstration désactivée en production." },
        { status: 403 }
      );
    }

    const email = body.demo
      ? process.env.ADMIN_EMAIL?.trim() || "admin@electromenagermonde.dz"
      : String(body.email || "");
    const password = body.demo
      ? process.env.ADMIN_PASSWORD?.trim() || "Admin2026!"
      : String(body.password || "");

    const authResult = await authenticateAdminCredentials(email, password);
    if (!authResult.ok) {
      return NextResponse.json(
        { ok: false, error: authResult.error },
        { status: 401 }
      );
    }

    const response = NextResponse.json({
      ok: true,
      session: authResult.session,
    });
    return attachAdminCookie(response, authResult.session);
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Erreur d'authentification.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  return clearAdminCookie(response);
}

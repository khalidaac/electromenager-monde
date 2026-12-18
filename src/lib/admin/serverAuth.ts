import { createHmac, timingSafeEqual, createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { getSupabaseAdminClient, getSupabaseAnonClient } from "@/lib/supabase/server";
import type { AdminSession } from "./types";

export const ADMIN_COOKIE_NAME = "em_admin_token";
const TOKEN_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

interface SignedCookiePayload {
  id: string;
  email: string;
  name: string;
  role: AdminSession["role"];
  provider: AdminSession["provider"];
  iat: number;
  exp: number;
}

function getSigningSecret(): string {
  const raw =
    process.env.ADMIN_SESSION_SECRET?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.IMAGEKIT_PRIVATE_KEY?.trim() ||
    "em-monde-dev-ephemeral-signing-key";

  return createHash("sha256")
    .update(`em-monde-admin-cookie-v1:${raw}`)
    .digest("hex");
}

function toBase64Url(input: string): string {
  return Buffer.from(input, "utf8").toString("base64url");
}

function fromBase64Url(input: string): string {
  return Buffer.from(input, "base64url").toString("utf8");
}

function signData(data: string): string {
  return createHmac("sha256", getSigningSecret()).update(data).digest("base64url");
}

export function createSignedAdminToken(session: AdminSession): string {
  const now = Date.now();
  const payload: SignedCookiePayload = {
    id: session.id,
    email: session.email,
    name: session.name,
    role: session.role,
    provider: session.provider,
    iat: now,
    exp: now + TOKEN_TTL_MS,
  };
  const encodedPayload = toBase64Url(JSON.stringify(payload));
  const signature = signData(encodedPayload);
  return `${encodedPayload}.${signature}`;
}

export function verifySignedAdminToken(token: string | undefined | null): AdminSession | null {
  if (!token || typeof token !== "string") return null;
  const dotIdx = token.indexOf(".");
  if (dotIdx <= 0) return null;

  const encodedPayload = token.slice(0, dotIdx);
  const providedSig = token.slice(dotIdx + 1);
  if (!encodedPayload || !providedSig) return null;

  const expectedSig = signData(encodedPayload);
  const a = Buffer.from(providedSig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const parsed = JSON.parse(fromBase64Url(encodedPayload)) as SignedCookiePayload;
    if (!parsed?.email || !parsed?.exp || Date.now() > parsed.exp) {
      return null;
    }
    return {
      id: parsed.id,
      email: parsed.email,
      name: parsed.name,
      role: parsed.role,
      loggedInAtISO: new Date(parsed.iat).toISOString(),
      provider: parsed.provider,
    };
  } catch {
    return null;
  }
}

export function extractCookieValue(cookieHeader: string | null, name: string): string | null {
  if (!cookieHeader) return null;
  const pairs = cookieHeader.split(";");
  for (const pair of pairs) {
    const idx = pair.indexOf("=");
    if (idx === -1) continue;
    const key = pair.slice(0, idx).trim();
    if (key === name) {
      return decodeURIComponent(pair.slice(idx + 1).trim());
    }
  }
  return null;
}

function mapDbRoleToSessionRole(role?: string | null): AdminSession["role"] {
  return role === "manager" || role === "gestionnaire"
    ? "Gestionnaire"
    : "Super Administrateur";
}

async function checkSupabaseAdminRecord(email: string): Promise<{
  tableExists: boolean;
  foundActive: boolean;
  record?: { id: string; email: string; full_name: string; role: string };
}> {
  const adminClient = getSupabaseAdminClient();
  if (!adminClient) {
    return { tableExists: false, foundActive: false };
  }

  const { data, error } = await adminClient
    .from("admin_users")
    .select("id,email,full_name,role,active")
    .eq("email", email.toLowerCase())
    .maybeSingle();

  if (error) {
    if (error.code === "PGRST205" || error.code === "42P01") {
      return { tableExists: false, foundActive: false };
    }
    return { tableExists: true, foundActive: false };
  }

  if (!data || data.active === false) {
    return { tableExists: true, foundActive: false };
  }

  return {
    tableExists: true,
    foundActive: true,
    record: {
      id: String(data.id),
      email: String(data.email),
      full_name: String(data.full_name || "Administrateur"),
      role: String(data.role || "super_admin"),
    },
  };
}

export async function requireAdminSession(
  request: Request
): Promise<AdminSession | null> {
  // 1. Check Bearer token (Supabase Auth JWT)
  const authHeader = request.headers.get("authorization");
  if (authHeader?.startsWith("Bearer ")) {
    const accessToken = authHeader.slice(7).trim();
    const anonClient = getSupabaseAnonClient();
    if (anonClient && accessToken) {
      const { data, error } = await anonClient.auth.getUser(accessToken);
      if (!error && data.user?.email) {
        const dbCheck = await checkSupabaseAdminRecord(data.user.email);
        if (dbCheck.foundActive && dbCheck.record) {
          return {
            id: dbCheck.record.id,
            email: dbCheck.record.email,
            name: dbCheck.record.full_name,
            role: mapDbRoleToSessionRole(dbCheck.record.role),
            loggedInAtISO: new Date().toISOString(),
            provider: "supabase",
          };
        }
        const appRole = String(data.user.app_metadata?.role || "").toLowerCase();
        if (
          !dbCheck.tableExists &&
          (appRole === "admin" || appRole === "super_admin" || appRole === "manager")
        ) {
          return {
            id: data.user.id,
            email: data.user.email,
            name: String(
              data.user.user_metadata?.full_name ||
                data.user.user_metadata?.name ||
                "Administrateur"
            ),
            role: mapDbRoleToSessionRole(appRole),
            loggedInAtISO: new Date().toISOString(),
            provider: "supabase",
          };
        }
      }
    }
    return null;
  }

  // 2. Check signed HttpOnly admin cookie
  const token = extractCookieValue(request.headers.get("cookie"), ADMIN_COOKIE_NAME);
  const cookieSession = verifySignedAdminToken(token);
  if (!cookieSession) return null;

  // Cross-check active admin status in Supabase when table exists
  const dbCheck = await checkSupabaseAdminRecord(cookieSession.email);
  if (dbCheck.tableExists && !dbCheck.foundActive) {
    return null;
  }

  return cookieSession;
}

export async function authenticateAdminCredentials(
  email: string,
  password: string
): Promise<
  | { ok: true; session: AdminSession }
  | { ok: false; error: string }
> {
  const cleanEmail = email.trim().toLowerCase();
  const cleanPassword = password.trim();

  if (!cleanEmail || !cleanPassword) {
    return {
      ok: false,
      error: "Veuillez saisir votre adresse email et votre mot de passe.",
    };
  }

  // 1. Try Supabase Auth first
  const anonClient = getSupabaseAnonClient();
  if (anonClient) {
    const { data, error } = await anonClient.auth.signInWithPassword({
      email: cleanEmail,
      password: cleanPassword,
    });

    if (!error && data.user?.email) {
      const dbCheck = await checkSupabaseAdminRecord(data.user.email);
      const appRole = String(data.user.app_metadata?.role || "").toLowerCase();
      const hasVerifiedAppRole =
        appRole === "super_admin" || appRole === "admin" || appRole === "manager";

      if (dbCheck.tableExists && !dbCheck.foundActive) {
        return {
          ok: false,
          error: "Ce compte n'est pas autorisé à accéder au back-office administrateur.",
        };
      }
      if (!dbCheck.tableExists && !hasVerifiedAppRole) {
        return {
          ok: false,
          error: "Ce compte n'est pas autorisé à accéder au back-office administrateur.",
        };
      }

      return {
        ok: true,
        session: {
          id: dbCheck.record?.id || data.user.id,
          email: data.user.email,
          name:
            dbCheck.record?.full_name ||
            String(
              data.user.user_metadata?.full_name ||
                data.user.user_metadata?.name ||
                "Administrateur"
            ),
          role: mapDbRoleToSessionRole(dbCheck.record?.role || appRole),
          loggedInAtISO: new Date().toISOString(),
          provider: "supabase",
        },
      };
    }
  }

  // 2. Fallback développement uniquement (désactivé par défaut en production)
  const allowDemoLogin =
    process.env.NODE_ENV !== "production" ||
    process.env.ADMIN_ALLOW_DEMO_LOGIN === "true";
  const expectedEmail = (
    process.env.ADMIN_EMAIL?.trim() || "admin@electromenagermonde.dz"
  ).toLowerCase();
  const expectedPassword = process.env.ADMIN_PASSWORD?.trim() || "Admin2026!";

  if (allowDemoLogin && cleanEmail === expectedEmail && cleanPassword === expectedPassword) {
    const dbCheck = await checkSupabaseAdminRecord(cleanEmail);
    if (dbCheck.tableExists && !dbCheck.foundActive) {
      return {
        ok: false,
        error: "Compte administrateur désactivé dans Supabase.",
      };
    }
    return {
      ok: true,
      session: {
        id: dbCheck.record?.id || "admin-server-1",
        email: expectedEmail,
        name: dbCheck.record?.full_name || "Administrateur Principal",
        role: mapDbRoleToSessionRole(dbCheck.record?.role),
        loggedInAtISO: new Date().toISOString(),
        provider: dbCheck.foundActive ? "supabase" : "demo",
      },
    };
  }

  return {
    ok: false,
    error: "Identifiants administrateur invalides.",
  };
}

export function attachAdminCookie(response: NextResponse, session: AdminSession): NextResponse {
  const token = createSignedAdminToken(session);
  response.cookies.set({
    name: ADMIN_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: Math.floor(TOKEN_TTL_MS / 1000),
  });
  return response;
}

export function clearAdminCookie(response: NextResponse): NextResponse {
  response.cookies.set({
    name: ADMIN_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 0,
  });
  return response;
}

export function unauthorizedAdminResponse(
  message = "Accès administrateur non autorisé. Veuillez vous connecter."
): NextResponse {
  return NextResponse.json({ ok: false, error: message }, { status: 401 });
}

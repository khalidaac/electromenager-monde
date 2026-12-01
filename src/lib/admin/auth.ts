import type { AdminSession } from "./types";

const ADMIN_SESSION_STORAGE_KEY = "em_monde_admin_session_v1";

export const DEMO_ADMIN_CREDENTIALS = {
  email: "admin@electromenagermonde.dz",
  password: "Admin2026!",
  name: "Administrateur Principal",
  role: "Super Administrateur" as const,
};

/**
 * Contrat d'authentification prêt pour une migration vers Supabase Auth
 * (ex: supabase.auth.signInWithPassword / signOut / getSession côté serveur ou middleware).
 */
export interface AdminAuthService {
  getSession(): AdminSession | null;
  signIn(email: string, password: string): Promise<{ ok: true; session: AdminSession } | { ok: false; error: string }>;
  signInDemo(): Promise<AdminSession>;
  signOut(): Promise<void>;
}

class LocalDemoAdminAuthService implements AdminAuthService {
  getSession(): AdminSession | null {
    if (typeof window === "undefined") return null;
    try {
      const raw = localStorage.getItem(ADMIN_SESSION_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as AdminSession;
      if (!parsed || !parsed.email) return null;
      return parsed;
    } catch {
      return null;
    }
  }

  async signIn(
    email: string,
    password: string
  ): Promise<{ ok: true; session: AdminSession } | { ok: false; error: string }> {
    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();

    if (!cleanEmail || !cleanPassword) {
      return { ok: false, error: "Veuillez saisir votre adresse email et votre mot de passe." };
    }

    if (
      cleanEmail === DEMO_ADMIN_CREDENTIALS.email.toLowerCase() &&
      cleanPassword === DEMO_ADMIN_CREDENTIALS.password
    ) {
      const session: AdminSession = {
        id: "admin-demo-1",
        email: DEMO_ADMIN_CREDENTIALS.email,
        name: DEMO_ADMIN_CREDENTIALS.name,
        role: DEMO_ADMIN_CREDENTIALS.role,
        loggedInAtISO: new Date().toISOString(),
        provider: "demo",
      };
      this.persistSession(session);
      return { ok: true, session };
    }

    return {
      ok: false,
      error: "Identifiants incorrects. Utilisez les identifiants de démonstration affichés ci-dessous.",
    };
  }

  async signInDemo(): Promise<AdminSession> {
    const session: AdminSession = {
      id: "admin-demo-1",
      email: DEMO_ADMIN_CREDENTIALS.email,
      name: DEMO_ADMIN_CREDENTIALS.name,
      role: DEMO_ADMIN_CREDENTIALS.role,
      loggedInAtISO: new Date().toISOString(),
      provider: "demo",
    };
    this.persistSession(session);
    return session;
  }

  async signOut(): Promise<void> {
    if (typeof window === "undefined") return;
    try {
      localStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }

  private persistSession(session: AdminSession): void {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(ADMIN_SESSION_STORAGE_KEY, JSON.stringify(session));
    } catch {
      // Ignore storage errors
    }
  }
}

export const adminAuthService: AdminAuthService = new LocalDemoAdminAuthService();

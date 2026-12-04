import type { AdminSession } from "./types";

const ADMIN_SESSION_STORAGE_KEY = "em_monde_admin_session_v1";

export const DEMO_ADMIN_CREDENTIALS = {
  email: "admin@electromenagermonde.dz",
  password: "Admin2026!",
  name: "Administrateur Principal",
  role: "Super Administrateur" as const,
};

/**
 * Service d'authentification administrateur avec vérification côté serveur
 * via cookie HttpOnly signé et prise en charge Supabase Auth.
 * Le localStorage sert uniquement de cache d'affichage UI et ne suffit jamais
 * pour appeler les routes `/api/admin/*`.
 */
export interface AdminAuthService {
  getSession(): AdminSession | null;
  restoreServerSession(): Promise<AdminSession | null>;
  signIn(
    email: string,
    password: string
  ): Promise<{ ok: true; session: AdminSession } | { ok: false; error: string }>;
  signInDemo(): Promise<AdminSession>;
  signOut(): Promise<void>;
}

class ServerBackedAdminAuthService implements AdminAuthService {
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

  async restoreServerSession(): Promise<AdminSession | null> {
    if (typeof window === "undefined") return null;
    try {
      const res = await fetch("/api/admin/auth", {
        method: "GET",
        cache: "no-store",
        credentials: "include",
      });
      if (!res.ok) {
        this.clearLocalSession();
        return null;
      }
      const data = (await res.json()) as {
        authenticated?: boolean;
        session?: AdminSession | null;
      };
      if (data.authenticated && data.session) {
        this.persistSession(data.session);
        return data.session;
      }
      this.clearLocalSession();
      return null;
    } catch {
      return this.getSession();
    }
  }

  async signIn(
    email: string,
    password: string
  ): Promise<{ ok: true; session: AdminSession } | { ok: false; error: string }> {
    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();

    if (!cleanEmail || !cleanPassword) {
      return {
        ok: false,
        error: "Veuillez saisir votre adresse email et votre mot de passe.",
      };
    }

    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email: cleanEmail, password: cleanPassword }),
      });
      const payload = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        session?: AdminSession;
        error?: string;
      };

      if (!res.ok || !payload.ok || !payload.session) {
        return {
          ok: false,
          error: payload.error || "Identifiants administrateur invalides.",
        };
      }

      this.persistSession(payload.session);
      return { ok: true, session: payload.session };
    } catch {
      return {
        ok: false,
        error: "Impossible de joindre le serveur d'authentification.",
      };
    }
  }

  async signInDemo(): Promise<AdminSession> {
    const res = await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ demo: true }),
    });

    if (res.ok) {
      const payload = (await res.json().catch(() => ({}))) as {
        session?: AdminSession;
      };
      if (payload.session) {
        this.persistSession(payload.session);
        return payload.session;
      }
    }

    throw new Error("Connexion démonstration refusée par le serveur.");
  }

  async signOut(): Promise<void> {
    this.clearLocalSession();
    if (typeof window === "undefined") return;
    try {
      await fetch("/api/admin/auth", {
        method: "DELETE",
        credentials: "include",
      });
    } catch {
      // Ignore network errors on sign out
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

  private clearLocalSession(): void {
    if (typeof window === "undefined") return;
    try {
      localStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }
}

export const adminAuthService: AdminAuthService = new ServerBackedAdminAuthService();

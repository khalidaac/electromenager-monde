"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { Session, User } from "@supabase/supabase-js";
import type { CustomerAddress, CustomerProfile } from "@/types/customer";
import type { TrackedOrderView } from "@/data/orderTracking";
import {
  getSupabaseBrowserClient,
  isSupabaseBrowserConfigured,
} from "@/lib/supabase/browser";

interface SignUpInput {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  emailRedirectTo?: string;
}

interface ActionResult {
  ok: boolean;
  error?: string;
  needsEmailVerification?: boolean;
}

interface CustomerAuthContextValue {
  configured: boolean;
  loading: boolean;
  profileLoading: boolean;
  session: Session | null;
  user: User | null;
  profile: CustomerProfile | null;
  addresses: CustomerAddress[];
  signIn: (email: string, password: string) => Promise<ActionResult>;
  signUp: (input: SignUpInput) => Promise<ActionResult>;
  signOut: () => Promise<void>;
  requestPasswordReset: (email: string, redirectTo?: string) => Promise<ActionResult>;
  updatePassword: (newPassword: string) => Promise<ActionResult>;
  refreshAccount: () => Promise<void>;
  updateProfile: (input: {
    fullName: string;
    phone: string;
    wilaya: string;
    commune: string;
    address: string;
    instructions: string;
  }) => Promise<ActionResult>;
  addAddress: (input: {
    label: string;
    fullName: string;
    phone: string;
    wilaya: string;
    commune: string;
    address: string;
    instructions: string;
    isDefault?: boolean;
  }) => Promise<ActionResult>;
  updateAddress: (
    id: string,
    patch: Partial<{
      label: string;
      fullName: string;
      phone: string;
      wilaya: string;
      commune: string;
      address: string;
      instructions: string;
      isDefault: boolean;
    }>
  ) => Promise<ActionResult>;
  deleteAddress: (id: string) => Promise<ActionResult>;
  fetchMyOrders: () => Promise<{ ok: boolean; orders: TrackedOrderView[]; error?: string }>;
}

const CustomerAuthContext = createContext<CustomerAuthContextValue | null>(null);

export function CustomerAuthProvider({ children }: { children: React.ReactNode }) {
  const configured = isSupabaseBrowserConfigured();
  const [loading, setLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<CustomerProfile | null>(null);
  const [addresses, setAddresses] = useState<CustomerAddress[]>([]);

  const loadAccountFromToken = useCallback(async (accessToken: string | undefined) => {
    if (!accessToken) {
      setProfile(null);
      setAddresses([]);
      return;
    }

    setProfileLoading(true);
    try {
      const res = await fetch("/api/account/profile", {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        cache: "no-store",
      });
      if (!res.ok) {
        return;
      }
      const data = (await res.json()) as {
        ok: boolean;
        profile?: CustomerProfile;
        addresses?: CustomerAddress[];
      };
      if (data.ok) {
        setProfile(data.profile ?? null);
        setAddresses(data.addresses ?? []);
      }
    } catch {
      // Silencieux en cas de perte réseau temporaire
    } finally {
      setProfileLoading(false);
    }
  }, []);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setLoading(false);
      return;
    }

    let active = true;

    supabase.auth
      .getSession()
      .then(async ({ data }) => {
        if (!active) return;
        const nextSession = data.session ?? null;
        setSession(nextSession);
        setUser(nextSession?.user ?? null);
        if (nextSession?.access_token) {
          await loadAccountFromToken(nextSession.access_token);
        }
        if (active) setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      if (nextSession?.access_token) {
        loadAccountFromToken(nextSession.access_token);
      } else {
        setProfile(null);
        setAddresses([]);
      }
      setLoading(false);
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [loadAccountFromToken]);

  const refreshAccount = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (token) {
      await loadAccountFromToken(token);
    }
  }, [loadAccountFromToken]);

  const getValidToken = useCallback(async (): Promise<string | null> => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return session?.access_token ?? null;
    const { data } = await supabase.auth.getSession();
    return data.session?.access_token ?? session?.access_token ?? null;
  }, [session?.access_token]);

  const signIn = useCallback(async (email: string, password: string): Promise<ActionResult> => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      return { ok: false, error: "Authentification Supabase non configurée." };
    }
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    if (error) {
      return { ok: false, error: error.message };
    }
    if (data.session?.access_token) {
      await loadAccountFromToken(data.session.access_token);
    }
    return { ok: true };
  }, [loadAccountFromToken]);

  const signUp = useCallback(async (input: SignUpInput): Promise<ActionResult> => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      return { ok: false, error: "Authentification Supabase non configurée." };
    }

    const { data, error } = await supabase.auth.signUp({
      email: input.email.trim().toLowerCase(),
      password: input.password,
      options: {
        emailRedirectTo: input.emailRedirectTo,
        data: {
          full_name: input.fullName.trim(),
          phone: input.phone.trim(),
          wilaya: "16 - Alger",
        },
      },
    });

    if (error) {
      return { ok: false, error: error.message };
    }

    if (data.session?.access_token) {
      await fetch("/api/account/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${data.session.access_token}`,
        },
        body: JSON.stringify({
          fullName: input.fullName.trim(),
          phone: input.phone.trim(),
          wilaya: "16 - Alger",
          commune: "",
          address: "",
          instructions: "",
        }),
      }).catch(() => {});
      await loadAccountFromToken(data.session.access_token);
      return { ok: true, needsEmailVerification: false };
    }

    return { ok: true, needsEmailVerification: true };
  }, [loadAccountFromToken]);

  const signOut = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut().catch(() => {});
    }
    setSession(null);
    setUser(null);
    setProfile(null);
    setAddresses([]);
  }, []);

  const requestPasswordReset = useCallback(
    async (email: string, redirectTo?: string): Promise<ActionResult> => {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        return { ok: false, error: "Authentification Supabase non configurée." };
      }
      const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim().toLowerCase(),
        redirectTo ? { redirectTo } : undefined
      );
      if (error) return { ok: false, error: error.message };
      return { ok: true };
    },
    []
  );

  const updatePassword = useCallback(async (newPassword: string): Promise<ActionResult> => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      return { ok: false, error: "Authentification Supabase non configurée." };
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  }, []);

  const updateProfile = useCallback(
    async (input: {
      fullName: string;
      phone: string;
      wilaya: string;
      commune: string;
      address: string;
      instructions: string;
    }): Promise<ActionResult> => {
      const token = await getValidToken();
      if (!token) return { ok: false, error: "Session expirée." };

      const res = await fetch("/api/account/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(input),
      });
      const data = (await res.json()) as {
        ok: boolean;
        profile?: CustomerProfile;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        return { ok: false, error: data.error || "Impossible d'enregistrer." };
      }
      if (data.profile) setProfile(data.profile);
      return { ok: true };
    },
    [getValidToken]
  );

  const addAddress = useCallback(
    async (input: {
      label: string;
      fullName: string;
      phone: string;
      wilaya: string;
      commune: string;
      address: string;
      instructions: string;
      isDefault?: boolean;
    }): Promise<ActionResult> => {
      const token = await getValidToken();
      if (!token) return { ok: false, error: "Session expirée." };

      const res = await fetch("/api/account/addresses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(input),
      });
      const data = (await res.json()) as {
        ok: boolean;
        addresses?: CustomerAddress[];
        error?: string;
      };
      if (!res.ok || !data.ok) {
        return { ok: false, error: data.error || "Erreur lors de l'ajout." };
      }
      if (data.addresses) setAddresses(data.addresses);
      return { ok: true };
    },
    [getValidToken]
  );

  const updateAddress = useCallback(
    async (
      id: string,
      patch: Partial<{
        label: string;
        fullName: string;
        phone: string;
        wilaya: string;
        commune: string;
        address: string;
        instructions: string;
        isDefault: boolean;
      }>
    ): Promise<ActionResult> => {
      const token = await getValidToken();
      if (!token) return { ok: false, error: "Session expirée." };

      const res = await fetch("/api/account/addresses", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ id, ...patch }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        addresses?: CustomerAddress[];
        error?: string;
      };
      if (!res.ok || !data.ok) {
        return { ok: false, error: data.error || "Erreur lors de la mise à jour." };
      }
      if (data.addresses) setAddresses(data.addresses);
      return { ok: true };
    },
    [getValidToken]
  );

  const deleteAddress = useCallback(
    async (id: string): Promise<ActionResult> => {
      const token = await getValidToken();
      if (!token) return { ok: false, error: "Session expirée." };

      const res = await fetch(`/api/account/addresses?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = (await res.json()) as {
        ok: boolean;
        addresses?: CustomerAddress[];
        error?: string;
      };
      if (!res.ok || !data.ok) {
        return { ok: false, error: data.error || "Erreur lors de la suppression." };
      }
      if (data.addresses) setAddresses(data.addresses);
      return { ok: true };
    },
    [getValidToken]
  );

  const fetchMyOrders = useCallback(async () => {
    const token = await getValidToken();
    if (!token) return { ok: false, orders: [], error: "Non authentifié." };

    const res = await fetch("/api/account/orders", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });
    const data = (await res.json()) as {
      ok: boolean;
      orders?: TrackedOrderView[];
      error?: string;
    };
    if (!res.ok || !data.ok) {
      return { ok: false, orders: [], error: data.error };
    }
    return { ok: true, orders: data.orders ?? [] };
  }, [getValidToken]);

  const value = useMemo<CustomerAuthContextValue>(
    () => ({
      configured,
      loading,
      profileLoading,
      session,
      user,
      profile,
      addresses,
      signIn,
      signUp,
      signOut,
      requestPasswordReset,
      updatePassword,
      refreshAccount,
      updateProfile,
      addAddress,
      updateAddress,
      deleteAddress,
      fetchMyOrders,
    }),
    [
      configured,
      loading,
      profileLoading,
      session,
      user,
      profile,
      addresses,
      signIn,
      signUp,
      signOut,
      requestPasswordReset,
      updatePassword,
      refreshAccount,
      updateProfile,
      addAddress,
      updateAddress,
      deleteAddress,
      fetchMyOrders,
    ]
  );

  return (
    <CustomerAuthContext.Provider value={value}>
      {children}
    </CustomerAuthContext.Provider>
  );
}

export function useCustomerAuth() {
  const ctx = useContext(CustomerAuthContext);
  if (!ctx) {
    throw new Error("useCustomerAuth must be used inside CustomerAuthProvider");
  }
  return ctx;
}

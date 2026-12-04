"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { NextIntlClientProvider } from "next-intl";
import frMessages from "../../../messages/fr.json";
import enMessages from "../../../messages/en.json";
import arMessages from "../../../messages/ar.json";
import {
  ADMIN_LOCALE_COOKIE,
  ADMIN_LOCALE_STORAGE_KEY,
  defaultLocale,
  getLocaleDir,
  locales,
  type AppLocale,
} from "@/i18n/routing";

const MESSAGES_MAP = {
  fr: frMessages,
  en: enMessages,
  ar: arMessages,
} as const;

function isAppLocale(value: string | null | undefined): value is AppLocale {
  return Boolean(value && (locales as readonly string[]).includes(value));
}

function readCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = document.cookie.match(new RegExp(`(?:^|; )${escaped}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

interface AdminI18nContextValue {
  adminLocale: AppLocale;
  dir: "ltr" | "rtl";
  setAdminLocale: (next: AppLocale) => void;
}

const AdminI18nContext = createContext<AdminI18nContextValue>({
  adminLocale: defaultLocale,
  dir: "ltr",
  setAdminLocale: () => {},
});

export function AdminI18nProvider({ children }: { children: React.ReactNode }) {
  const [adminLocale, setAdminLocaleState] = useState<AppLocale>(defaultLocale);

  useEffect(() => {
    let initial: AppLocale = defaultLocale;
    try {
      const stored = window.localStorage.getItem(ADMIN_LOCALE_STORAGE_KEY);
      if (isAppLocale(stored)) {
        initial = stored;
      } else {
        const cookieVal = readCookie(ADMIN_LOCALE_COOKIE) ?? readCookie("NEXT_LOCALE");
        if (isAppLocale(cookieVal)) {
          initial = cookieVal;
        }
      }
    } catch {
      // ignore storage errors
    }
    setAdminLocaleState(initial);
    document.documentElement.lang = initial;
    document.documentElement.dir = getLocaleDir(initial);
  }, []);

  const setAdminLocale = useCallback((next: AppLocale) => {
    setAdminLocaleState(next);
    try {
      window.localStorage.setItem(ADMIN_LOCALE_STORAGE_KEY, next);
      document.cookie = `${ADMIN_LOCALE_COOKIE}=${next}; path=/; max-age=31536000; SameSite=Lax`;
    } catch {
      // ignore
    }
    if (typeof document !== "undefined") {
      document.documentElement.lang = next;
      document.documentElement.dir = getLocaleDir(next);
    }
  }, []);

  const dir = getLocaleDir(adminLocale);
  const value = useMemo(
    () => ({ adminLocale, dir, setAdminLocale }),
    [adminLocale, dir, setAdminLocale]
  );

  return (
    <AdminI18nContext.Provider value={value}>
      <NextIntlClientProvider
        locale={adminLocale}
        messages={MESSAGES_MAP[adminLocale]}
        timeZone="Africa/Algiers"
      >
        <div dir={dir} className="min-h-screen">
          {children}
        </div>
      </NextIntlClientProvider>
    </AdminI18nContext.Provider>
  );
}

export function useAdminI18n() {
  return useContext(AdminI18nContext);
}

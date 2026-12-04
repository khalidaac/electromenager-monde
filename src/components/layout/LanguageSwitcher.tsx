"use client";

import React, { useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";
import { useParams, useSearchParams } from "next/navigation";
import { Check, ChevronDown, Globe } from "lucide-react";
import {
  LOCALE_METADATA,
  LOCALE_STORAGE_KEY,
  locales,
  type AppLocale,
} from "@/i18n/routing";
import {
  resolveIntlHref,
  useIntlRouter,
  usePathname,
} from "@/i18n/navigation";

function persistLocalePreference(locale: AppLocale) {
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // Ignore storage errors
  }
  if (typeof document !== "undefined") {
    document.cookie = `NEXT_LOCALE=${locale}; Path=/; Max-Age=31536000; SameSite=Lax`;
    document.documentElement.lang = locale;
    document.documentElement.dir = LOCALE_METADATA[locale].dir;
  }
}

export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const locale = useLocale() as AppLocale;
  const pathname = usePathname();
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useIntlRouter();

  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  // Synchronise le DOM & localStorage à la langue courante sans jamais l'écraser automatiquement
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = locale;
      document.documentElement.dir = LOCALE_METADATA[locale]?.dir ?? "ltr";
    }
  }, [locale]);

  const handleSelectLocale = (nextLocale: AppLocale) => {
    setOpen(false);
    if (nextLocale === locale) return;
    persistLocalePreference(nextLocale);

    const rawPath = pathname || "/";
    const queryStr = searchParams?.toString();
    const fullInternal = queryStr ? `${rawPath}?${queryStr}` : rawPath;

    // Reconstruire l'URL cible en conservant les paramètres dynamiques
    if (params && (params.slug || params.brandSlug)) {
      if (rawPath.includes("/categories/telephones") && params.brandSlug) {
        router.replace(
          {
            pathname: "/categories/telephones/[brandSlug]",
            params: { brandSlug: String(params.brandSlug) },
          },
          { locale: nextLocale }
        );
        return;
      }
      if (rawPath.includes("/categories/") && params.slug) {
        router.replace(
          {
            pathname: "/categories/[slug]",
            params: { slug: String(params.slug) },
          },
          { locale: nextLocale }
        );
        return;
      }
      if ((rawPath.includes("/marques/") || rawPath.includes("/brands/")) && params.slug) {
        router.replace(
          {
            pathname: "/marques/[slug]",
            params: { slug: String(params.slug) },
          },
          { locale: nextLocale }
        );
        return;
      }
      if ((rawPath.includes("/produits/") || rawPath.includes("/products/")) && params.slug) {
        router.replace(
          {
            pathname: "/produits/[slug]",
            params: { slug: String(params.slug) },
          },
          { locale: nextLocale }
        );
        return;
      }
    }

    router.replace(
      resolveIntlHref(fullInternal) as Parameters<typeof router.replace>[0],
      { locale: nextLocale }
    );
  };

  const currentMeta = LOCALE_METADATA[locale] ?? LOCALE_METADATA.fr;

  if (compact) {
    return (
      <div className="flex items-center gap-1.5">
        {locales.map((loc) => {
          const meta = LOCALE_METADATA[loc];
          const active = loc === locale;
          return (
            <button
              key={loc}
              type="button"
              onClick={() => handleSelectLocale(loc)}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                active
                  ? "bg-emerald-600 text-white"
                  : "bg-white/10 text-slate-200 hover:bg-white/20"
              }`}
            >
              <span>{meta.flag}</span>
              <span>{meta.nativeName}</span>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={currentMeta.nativeName}
        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-bold text-[#0B1528] transition-all hover:border-emerald-500/60 hover:bg-emerald-50/40 cursor-pointer sm:px-3"
      >
        <Globe className="hidden h-3.5 w-3.5 text-emerald-600 sm:block" />
        <span aria-hidden="true">{currentMeta.flag}</span>
        <span className="hidden sm:inline">{currentMeta.nativeName}</span>
        <span className="uppercase sm:hidden">{currentMeta.code}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-slate-400 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute end-0 top-full z-50 mt-2 w-44 overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl"
        >
          {locales.map((loc) => {
            const meta = LOCALE_METADATA[loc];
            const active = loc === locale;
            return (
              <button
                key={loc}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => handleSelectLocale(loc)}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? "bg-emerald-50 text-emerald-700 font-bold"
                    : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <span>{meta.flag}</span>
                  <span>{meta.nativeName}</span>
                </span>
                {active && <Check className="h-3.5 w-3.5 text-emerald-600" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

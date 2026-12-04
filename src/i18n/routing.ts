import { defineRouting } from "next-intl/routing";

export const locales = ["fr", "en", "ar"] as const;
export type AppLocale = (typeof locales)[number];

export const defaultLocale: AppLocale = "fr";

export const LOCALE_STORAGE_KEY = "em_monde_locale";
export const ADMIN_LOCALE_STORAGE_KEY = "em_monde_admin_locale";
export const ADMIN_LOCALE_COOKIE = "em_admin_locale";

export const LOCALE_METADATA: Record<
  AppLocale,
  {
    code: AppLocale;
    name: string;
    nativeName: string;
    flag: string;
    dir: "ltr" | "rtl";
    hreflang: string;
    intlNumberLocale: string;
  }
> = {
  fr: {
    code: "fr",
    name: "Français",
    nativeName: "Français",
    flag: "🇫🇷",
    dir: "ltr",
    hreflang: "fr-DZ",
    intlNumberLocale: "fr-DZ",
  },
  en: {
    code: "en",
    name: "English",
    nativeName: "English",
    flag: "🇬🇧",
    dir: "ltr",
    hreflang: "en",
    intlNumberLocale: "en-US",
  },
  ar: {
    code: "ar",
    name: "العربية",
    nativeName: "العربية",
    flag: "🇩🇿",
    dir: "rtl",
    hreflang: "ar-DZ",
    intlNumberLocale: "ar-DZ",
  },
};

export function isAppLocale(value: unknown): value is AppLocale {
  return value === "fr" || value === "en" || value === "ar";
}

export function getLocaleDir(locale: AppLocale): "ltr" | "rtl" {
  return locale === "ar" ? "rtl" : "ltr";
}

export const routing = defineRouting({
  locales,
  defaultLocale,
  localePrefix: "always",
  localeDetection: true,
  alternateLinks: true,
  localeCookie: {
    name: "NEXT_LOCALE",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
    path: "/",
  },
  pathnames: {
    "/": "/",
    "/categories": {
      fr: "/categories",
      en: "/categories",
      ar: "/categories",
    },
    "/categories/[slug]": {
      fr: "/categories/[slug]",
      en: "/categories/[slug]",
      ar: "/categories/[slug]",
    },
    "/categories/telephones": {
      fr: "/categories/telephones",
      en: "/categories/phones",
      ar: "/categories/phones",
    },
    "/categories/telephones/[brandSlug]": {
      fr: "/categories/telephones/[brandSlug]",
      en: "/categories/phones/[brandSlug]",
      ar: "/categories/phones/[brandSlug]",
    },
    "/marques": {
      fr: "/marques",
      en: "/brands",
      ar: "/brands",
    },
    "/marques/[slug]": {
      fr: "/marques/[slug]",
      en: "/brands/[slug]",
      ar: "/brands/[slug]",
    },
    "/produits/[slug]": {
      fr: "/produits/[slug]",
      en: "/products/[slug]",
      ar: "/products/[slug]",
    },
    "/promotions": {
      fr: "/promotions",
      en: "/promotions",
      ar: "/promotions",
    },
    "/recherche": {
      fr: "/recherche",
      en: "/search",
      ar: "/search",
    },
    "/panier": {
      fr: "/panier",
      en: "/cart",
      ar: "/cart",
    },
    "/commander/cash": {
      fr: "/commander/cash",
      en: "/checkout/cash",
      ar: "/checkout/cash",
    },
    "/commander/avance": {
      fr: "/commander/avance",
      en: "/checkout/advance",
      ar: "/checkout/advance",
    },
    "/commander/facilite": {
      fr: "/commander/facilite",
      en: "/checkout/installments",
      ar: "/checkout/installments",
    },
    "/commande/confirmation": {
      fr: "/commande/confirmation",
      en: "/order/confirmation",
      ar: "/order/confirmation",
    },
    "/suivi-commande": {
      fr: "/suivi-commande",
      en: "/track-order",
      ar: "/track-order",
    },
    "/mon-compte": {
      fr: "/mon-compte",
      en: "/account",
      ar: "/account",
    },
    "/mon-compte/connexion": {
      fr: "/mon-compte/connexion",
      en: "/account/login",
      ar: "/account/login",
    },
    "/mon-compte/inscription": {
      fr: "/mon-compte/inscription",
      en: "/account/register",
      ar: "/account/register",
    },
    "/mon-compte/mot-de-passe-oublie": {
      fr: "/mon-compte/mot-de-passe-oublie",
      en: "/account/forgot-password",
      ar: "/account/forgot-password",
    },
  },
});

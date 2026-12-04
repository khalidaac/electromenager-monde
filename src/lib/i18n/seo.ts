import type { Metadata } from "next";
import { getPathname } from "@/i18n/navigation";
import { LOCALE_METADATA, locales, type AppLocale } from "@/i18n/routing";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "") ||
  "https://electromenagermonde.dz";

export function buildCanonicalAndHreflang(
  locale: AppLocale,
  href: Parameters<typeof getPathname>[0]["href"]
): Metadata["alternates"] {
  const canonicalPath = getPathname({ locale, href });
  const languages: Record<string, string> = {};

  for (const loc of locales) {
    const localizedPath = getPathname({ locale: loc, href });
    languages[LOCALE_METADATA[loc].hreflang] = `${SITE_URL}${localizedPath}`;
  }

  const defaultPath = getPathname({ locale: "fr", href });
  languages["x-default"] = `${SITE_URL}${defaultPath}`;

  return {
    canonical: `${SITE_URL}${canonicalPath}`,
    languages,
  };
}

export function buildOpenGraphLocale(locale: AppLocale): string {
  switch (locale) {
    case "ar":
      return "ar_DZ";
    case "en":
      return "en_US";
    default:
      return "fr_DZ";
  }
}

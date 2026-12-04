import type { MetadataRoute } from "next";
import { ALL_BRANDS, ALL_CATEGORIES } from "@/data/catalog";
import { PHONE_BRANDS } from "@/data/phoneBrands";
import { getAllProductSlugs } from "@/data/productDetails";
import { getPathname } from "@/i18n/navigation";
import { LOCALE_METADATA, locales } from "@/i18n/routing";
import { SITE_URL } from "@/lib/i18n/seo";

function buildAlternateUrls(
  href: Parameters<typeof getPathname>[0]["href"]
): Record<string, string> {
  const languages: Record<string, string> = {};
  for (const loc of locales) {
    languages[LOCALE_METADATA[loc].hreflang] = `${SITE_URL}${getPathname({ locale: loc, href })}`;
  }
  return languages;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [];

  const staticPaths: Array<Parameters<typeof getPathname>[0]["href"]> = [
    "/",
    "/categories",
    "/categories/telephones",
    "/marques",
    "/promotions",
    "/recherche",
    "/panier",
    "/suivi-commande",
  ];

  for (const href of staticPaths) {
    const languages = buildAlternateUrls(href);
    for (const loc of locales) {
      entries.push({
        url: `${SITE_URL}${getPathname({ locale: loc, href })}`,
        lastModified: now,
        changeFrequency: href === "/" ? "daily" : "weekly",
        priority: href === "/" ? 1 : 0.8,
        alternates: { languages },
      });
    }
  }

  for (const cat of ALL_CATEGORIES) {
    const href: Parameters<typeof getPathname>[0]["href"] = {
      pathname: "/categories/[slug]",
      params: { slug: cat.slug },
    };
    const languages = buildAlternateUrls(href);
    for (const loc of locales) {
      entries.push({
        url: `${SITE_URL}${getPathname({ locale: loc, href })}`,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.75,
        alternates: { languages },
      });
    }
  }

  for (const brand of ALL_BRANDS) {
    const href: Parameters<typeof getPathname>[0]["href"] = {
      pathname: "/marques/[slug]",
      params: { slug: brand.slug },
    };
    const languages = buildAlternateUrls(href);
    for (const loc of locales) {
      entries.push({
        url: `${SITE_URL}${getPathname({ locale: loc, href })}`,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.7,
        alternates: { languages },
      });
    }
  }

  for (const phoneBrand of PHONE_BRANDS) {
    const href: Parameters<typeof getPathname>[0]["href"] = {
      pathname: "/categories/telephones/[brandSlug]",
      params: { brandSlug: phoneBrand.slug },
    };
    const languages = buildAlternateUrls(href);
    for (const loc of locales) {
      entries.push({
        url: `${SITE_URL}${getPathname({ locale: loc, href })}`,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.7,
        alternates: { languages },
      });
    }
  }

  for (const slug of getAllProductSlugs()) {
    const href: Parameters<typeof getPathname>[0]["href"] = {
      pathname: "/produits/[slug]",
      params: { slug },
    };
    const languages = buildAlternateUrls(href);
    for (const loc of locales) {
      entries.push({
        url: `${SITE_URL}${getPathname({ locale: loc, href })}`,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.85,
        alternates: { languages },
      });
    }
  }

  return entries;
}

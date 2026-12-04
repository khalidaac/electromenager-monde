import React from "react";
import { createNavigation } from "next-intl/navigation";
import type { ComponentProps } from "react";
import { routing, type AppLocale } from "./routing";

export const {
  Link: IntlLink,
  redirect,
  usePathname,
  useRouter: useIntlRouter,
  getPathname,
} = createNavigation(routing);

type IntlLinkHref = ComponentProps<typeof IntlLink>["href"];

/**
 * Convertit un chemin canonique interne (ex: `/produits/tv-lg`, `/marques/lg`, `/recherche?q=...`)
 * en objet route compatible `next-intl` pour produire `/fr/...`, `/en/...`, `/ar/...`
 * avec les segments traduits (`/en/products/...`, `/en/brands/...`, etc.).
 */
export function resolveIntlHref(rawHref: string): IntlLinkHref {
  if (!rawHref || rawHref.startsWith("http") || rawHref.startsWith("mailto:") || rawHref.startsWith("tel:")) {
    return rawHref as IntlLinkHref;
  }

  const [pathPart, queryString] = rawHref.split("?");
  const query: Record<string, string> = {};
  if (queryString) {
    const sp = new URLSearchParams(queryString);
    sp.forEach((value, key) => {
      query[key] = value;
    });
  }
  const hasQuery = Object.keys(query).length > 0;

  const normalized = pathPart === "/" ? "/" : pathPart.replace(/\/+$/, "");

  const staticRoutes = new Set([
    "/",
    "/categories",
    "/categories/telephones",
    "/marques",
    "/promotions",
    "/recherche",
    "/panier",
    "/commander/cash",
    "/commander/avance",
    "/commander/facilite",
    "/commande/confirmation",
    "/suivi-commande",
    "/mon-compte",
    "/mon-compte/connexion",
    "/mon-compte/inscription",
    "/mon-compte/mot-de-passe-oublie",
  ]);

  if (staticRoutes.has(normalized)) {
    return (hasQuery ? { pathname: normalized, query } : normalized) as IntlLinkHref;
  }

  const phonesBrandMatch = normalized.match(/^\/categories\/telephones\/([^/]+)$/);
  if (phonesBrandMatch) {
    return {
      pathname: "/categories/telephones/[brandSlug]",
      params: { brandSlug: phonesBrandMatch[1] },
      ...(hasQuery ? { query } : {}),
    } as IntlLinkHref;
  }

  const categoryMatch = normalized.match(/^\/categories\/([^/]+)$/);
  if (categoryMatch) {
    return {
      pathname: "/categories/[slug]",
      params: { slug: categoryMatch[1] },
      ...(hasQuery ? { query } : {}),
    } as IntlLinkHref;
  }

  const brandMatch = normalized.match(/^\/marques\/([^/]+)$/);
  if (brandMatch) {
    return {
      pathname: "/marques/[slug]",
      params: { slug: brandMatch[1] },
      ...(hasQuery ? { query } : {}),
    } as IntlLinkHref;
  }

  const productMatch = normalized.match(/^\/produits\/([^/]+)$/);
  if (productMatch) {
    return {
      pathname: "/produits/[slug]",
      params: { slug: productMatch[1] },
      ...(hasQuery ? { query } : {}),
    } as IntlLinkHref;
  }

  return (hasQuery ? { pathname: normalized, query } : normalized) as IntlLinkHref;
}

export interface LocalizedLinkProps
  extends Omit<ComponentProps<typeof IntlLink>, "href"> {
  href: string | IntlLinkHref;
}

export function Link({ href, ...rest }: LocalizedLinkProps) {
  if (typeof href === "string") {
    if (
      href.startsWith("/admin") ||
      href.startsWith("/api") ||
      href.startsWith("http") ||
      href.startsWith("mailto:") ||
      href.startsWith("tel:")
    ) {
      return React.createElement("a", { href, ...rest });
    }
    return React.createElement(IntlLink, {
      href: resolveIntlHref(href),
      ...rest,
    });
  }
  return React.createElement(IntlLink, { href, ...rest });
}

export function useRouter() {
  const router = useIntlRouter();
  type RouterHref = Parameters<typeof router.push>[0];
  return {
    ...router,
    push: (href: string, options?: { locale?: AppLocale }) => {
      if (href.startsWith("/admin") || href.startsWith("http")) {
        window.location.href = href;
        return;
      }
      router.push(resolveIntlHref(href) as unknown as RouterHref, options);
    },
    replace: (href: string, options?: { locale?: AppLocale }) => {
      if (href.startsWith("/admin") || href.startsWith("http")) {
        window.location.replace(href);
        return;
      }
      router.replace(resolveIntlHref(href) as unknown as RouterHref, options);
    },
  };
}

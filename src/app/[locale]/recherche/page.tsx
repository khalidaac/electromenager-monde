import React, { Suspense } from "react";
import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SearchResultsClient } from "@/components/search/SearchResultsClient";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { FavoritesDrawer } from "@/components/cart/FavoritesDrawer";
import { Toast } from "@/components/ui/Toast";
import { routing, type AppLocale } from "@/i18n/routing";
import { buildCanonicalAndHreflang, buildOpenGraphLocale } from "@/lib/i18n/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const safeLocale: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;
  const t = await getTranslations({ locale: safeLocale, namespace: "Metadata" });
  return {
    title: t("searchTitle"),
    description: t("searchDesc"),
    alternates: buildCanonicalAndHreflang(safeLocale, "/recherche"),
    openGraph: {
      title: t("searchTitle"),
      description: t("searchDesc"),
      locale: buildOpenGraphLocale(safeLocale),
      type: "website",
    },
  };
}

export default async function RecherchePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const safeLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;
  setRequestLocale(safeLocale);
  const tCommon = await getTranslations({ locale: safeLocale, namespace: "Common" });

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Header />

      <main className="flex-1">
        <Suspense
          fallback={
            <div className="py-20 text-center text-sm text-slate-500">
              {tCommon("loading")}
            </div>
          }
        >
          <SearchResultsClient />
        </Suspense>
      </main>

      <Footer />

      <CartDrawer />
      <FavoritesDrawer />
      <Toast />
    </div>
  );
}

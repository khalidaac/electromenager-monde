import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CategoryListingClient } from "@/components/categories/CategoryListingClient";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { FavoritesDrawer } from "@/components/cart/FavoritesDrawer";
import { Toast } from "@/components/ui/Toast";
import {
  getAllListingCategorySlugs,
  getCategoryListingData,
} from "@/data/categoryListings";
import { routing, type AppLocale } from "@/i18n/routing";
import { localizeCategory } from "@/lib/i18n/localize";
import { buildCanonicalAndHreflang, buildOpenGraphLocale } from "@/lib/i18n/seo";

export function generateStaticParams() {
  return getAllListingCategorySlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const safeLocale: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;
  const data = getCategoryListingData(slug);
  if (!data) {
    return { title: "Électroménager Monde" };
  }
  const locCat = localizeCategory(data.category, safeLocale);
  return {
    title: `${locCat.name} | Électroménager Monde`,
    description: locCat.description,
    alternates: buildCanonicalAndHreflang(safeLocale, {
      pathname: "/categories/[slug]",
      params: { slug },
    }),
    openGraph: {
      title: `${locCat.name} | Électroménager Monde`,
      description: locCat.description,
      locale: buildOpenGraphLocale(safeLocale),
      type: "website",
    },
  };
}

export default async function CategoryListingPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const safeLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;
  setRequestLocale(safeLocale);

  const data = getCategoryListingData(slug);
  if (!data) {
    notFound();
  }

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Header />

      <main className="flex-1">
        <CategoryListingClient data={data} />
      </main>

      <Footer />

      <CartDrawer />
      <FavoritesDrawer />
      <Toast />
    </div>
  );
}

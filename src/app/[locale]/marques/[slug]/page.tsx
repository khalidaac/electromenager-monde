import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { BrandDetailClient } from "@/components/brands/BrandDetailClient";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { FavoritesDrawer } from "@/components/cart/FavoritesDrawer";
import { Toast } from "@/components/ui/Toast";
import { ALL_BRANDS } from "@/data/catalog";
import { getBrandDetailConfig } from "@/data/brandDetails";
import { routing, type AppLocale } from "@/i18n/routing";
import { buildCanonicalAndHreflang, buildOpenGraphLocale } from "@/lib/i18n/seo";

export function generateStaticParams() {
  return ALL_BRANDS.map((brand) => ({ slug: brand.slug }));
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
  const config = getBrandDetailConfig(slug);
  const t = await getTranslations({ locale: safeLocale, namespace: "Metadata" });
  if (!config) {
    return { title: t("brandsTitle") };
  }
  return {
    title: `${config.brand.displayName} | Électroménager Monde`,
    description: safeLocale === "fr" ? config.heroDescription : t("brandsDesc"),
    alternates: buildCanonicalAndHreflang(safeLocale, {
      pathname: "/marques/[slug]",
      params: { slug },
    }),
    openGraph: {
      title: `${config.brand.displayName} | Électroménager Monde`,
      description: safeLocale === "fr" ? config.heroDescription : t("brandsDesc"),
      locale: buildOpenGraphLocale(safeLocale),
      type: "website",
    },
  };
}

export default async function BrandDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const safeLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;
  setRequestLocale(safeLocale);

  const config = getBrandDetailConfig(slug);
  if (!config) {
    notFound();
  }

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Header />

      <main className="flex-1">
        <BrandDetailClient config={config} />
      </main>

      <Footer />

      <CartDrawer />
      <FavoritesDrawer />
      <Toast />
    </div>
  );
}

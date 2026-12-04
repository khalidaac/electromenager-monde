import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { PhoneBrandDetailClient } from "@/components/categories/PhoneBrandDetailClient";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { FavoritesDrawer } from "@/components/cart/FavoritesDrawer";
import { Toast } from "@/components/ui/Toast";
import { PHONE_BRANDS } from "@/data/phoneBrands";
import { getSmartphoneBrandPageData } from "@/data/phoneBrandCatalog";
import { routing, type AppLocale } from "@/i18n/routing";
import { buildCanonicalAndHreflang, buildOpenGraphLocale } from "@/lib/i18n/seo";

export function generateStaticParams() {
  return PHONE_BRANDS.map((brand) => ({ brandSlug: brand.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; brandSlug: string }>;
}): Promise<Metadata> {
  const { locale, brandSlug } = await params;
  const safeLocale: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;
  const data = getSmartphoneBrandPageData(brandSlug);
  const t = await getTranslations({ locale: safeLocale, namespace: "Metadata" });
  if (!data) {
    return { title: t("phonesTitle") };
  }
  return {
    title: `${data.brand.name} — ${t("phonesTitle")}`,
    description: t("phonesDesc"),
    alternates: buildCanonicalAndHreflang(safeLocale, {
      pathname: "/categories/telephones/[brandSlug]",
      params: { brandSlug },
    }),
    openGraph: {
      title: `${data.brand.name} — ${t("phonesTitle")}`,
      description: t("phonesDesc"),
      locale: buildOpenGraphLocale(safeLocale),
      type: "website",
    },
  };
}

export default async function PhoneBrandDetailPage({
  params,
}: {
  params: Promise<{ locale: string; brandSlug: string }>;
}) {
  const { locale, brandSlug } = await params;
  const safeLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;
  setRequestLocale(safeLocale);

  const data = getSmartphoneBrandPageData(brandSlug);
  if (!data) {
    notFound();
  }

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Header />

      <main className="flex-1">
        <PhoneBrandDetailClient data={data} />
      </main>

      <Footer />

      <CartDrawer />
      <FavoritesDrawer />
      <Toast />
    </div>
  );
}

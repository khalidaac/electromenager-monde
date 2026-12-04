import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ProductDetailClient } from "@/components/product/ProductDetailClient";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { FavoritesDrawer } from "@/components/cart/FavoritesDrawer";
import { Toast } from "@/components/ui/Toast";
import { getAllProductSlugs, getProductDetailBySlug } from "@/data/productDetails";
import { routing, type AppLocale } from "@/i18n/routing";
import { localizeProduct } from "@/lib/i18n/localize";
import { buildCanonicalAndHreflang, buildOpenGraphLocale } from "@/lib/i18n/seo";

export function generateStaticParams() {
  return getAllProductSlugs().map((slug) => ({ slug }));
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
  const data = getProductDetailBySlug(slug);
  if (!data) {
    return { title: "Électroménager Monde" };
  }
  const localized = localizeProduct(data.storeProduct, safeLocale);
  const localizedDesc =
    (localized as { description?: string }).description || data.description;
  return {
    title: `${localized.name} | Électroménager Monde`,
    description: localizedDesc,
    alternates: buildCanonicalAndHreflang(safeLocale, {
      pathname: "/produits/[slug]",
      params: { slug },
    }),
    openGraph: {
      title: `${localized.name} | Électroménager Monde`,
      description: localizedDesc,
      images: [data.storeProduct.image],
      locale: buildOpenGraphLocale(safeLocale),
      type: "website",
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const safeLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;
  setRequestLocale(safeLocale);

  const data = getProductDetailBySlug(slug);
  if (!data) {
    notFound();
  }

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Header />

      <main className="flex-1">
        <ProductDetailClient data={data} />
      </main>

      <Footer />

      <CartDrawer />
      <FavoritesDrawer />
      <Toast />
    </div>
  );
}

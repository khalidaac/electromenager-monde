import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { PhoneBrandDetailClient } from "@/components/categories/PhoneBrandDetailClient";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { FavoritesDrawer } from "@/components/cart/FavoritesDrawer";
import { Toast } from "@/components/ui/Toast";
import { PHONE_BRANDS } from "@/data/phoneBrands";
import { getSmartphoneBrandPageData } from "@/data/phoneBrandCatalog";

export function generateStaticParams() {
  return PHONE_BRANDS.map((brand) => ({ brandSlug: brand.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ brandSlug: string }>;
}): Promise<Metadata> {
  const { brandSlug } = await params;
  const data = getSmartphoneBrandPageData(brandSlug);
  if (!data) {
    return { title: "Téléphones introuvables | Électroménager Monde" };
  }
  return {
    title: `Téléphones ${data.brand.name} | Électroménager Monde`,
    description: `Découvrez tous les smartphones ${data.brand.name} neufs et scellés en Algérie. Garantie 24 mois, livraison 58 Wilayas et paiement en 3 mois sans intérêt.`,
  };
}

export default async function PhoneBrandDetailPage({
  params,
}: {
  params: Promise<{ brandSlug: string }>;
}) {
  const { brandSlug } = await params;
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

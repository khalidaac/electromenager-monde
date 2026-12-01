import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { BrandDetailClient } from "@/components/brands/BrandDetailClient";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { FavoritesDrawer } from "@/components/cart/FavoritesDrawer";
import { Toast } from "@/components/ui/Toast";
import { ALL_BRANDS } from "@/data/catalog";
import { getBrandDetailConfig } from "@/data/brandDetails";

export function generateStaticParams() {
  return ALL_BRANDS.map((brand) => ({ slug: brand.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const config = getBrandDetailConfig(slug);
  if (!config) {
    return { title: "Marque introuvable | Électroménager Monde" };
  }
  return {
    title: `${config.brand.displayName} | Électroménager Monde`,
    description: config.heroDescription,
  };
}

export default async function BrandDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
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

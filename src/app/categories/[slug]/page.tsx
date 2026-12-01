import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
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

export function generateStaticParams() {
  return getAllListingCategorySlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = getCategoryListingData(slug);
  if (!data) {
    return { title: "Catégorie introuvable | Électroménager Monde" };
  }
  return {
    title: `${data.category.name} | Électroménager Monde`,
    description: data.subtitle,
  };
}

export default async function CategoryListingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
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

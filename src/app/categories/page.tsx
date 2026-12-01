import React, { Suspense } from "react";
import type { Metadata } from "next";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CategoriesPageClient } from "@/components/categories/CategoriesPageClient";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { FavoritesDrawer } from "@/components/cart/FavoritesDrawer";
import { Toast } from "@/components/ui/Toast";

export const metadata: Metadata = {
  title: "Toutes nos catégories | Électroménager Monde",
  description:
    "Explorez nos 12 univers d'électroménager et téléphonie : Téléviseurs, Réfrigérateurs, Machines à laver, Climatiseurs, Cuisinières, Air Fryers et plus.",
};

export default function CategoriesPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Header />

      <main className="flex-1">
        <Suspense fallback={<div className="py-20 text-center text-sm text-slate-500">Chargement...</div>}>
          <CategoriesPageClient />
        </Suspense>
      </main>

      <Footer />

      <CartDrawer />
      <FavoritesDrawer />
      <Toast />
    </div>
  );
}

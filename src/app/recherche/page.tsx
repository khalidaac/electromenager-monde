import React, { Suspense } from "react";
import type { Metadata } from "next";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SearchResultsClient } from "@/components/search/SearchResultsClient";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { FavoritesDrawer } from "@/components/cart/FavoritesDrawer";
import { Toast } from "@/components/ui/Toast";

export const metadata: Metadata = {
  title: "Recherche | Électroménager Monde",
  description:
    "Recherchez un appareil, une catégorie ou une marque officielle chez Électroménager Monde.",
};

export default function RecherchePage() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Header />

      <main className="flex-1">
        <Suspense
          fallback={
            <div className="py-20 text-center text-sm text-slate-500">
              Recherche en cours...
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

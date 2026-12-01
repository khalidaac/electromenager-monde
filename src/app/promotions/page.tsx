import React from "react";
import type { Metadata } from "next";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { PromotionsPageClient } from "@/components/promotions/PromotionsPageClient";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { FavoritesDrawer } from "@/components/cart/FavoritesDrawer";
import { Toast } from "@/components/ui/Toast";

export const metadata: Metadata = {
  title: "Promotions du moment | Électroménager Monde",
  description:
    "Les meilleures offres et ventes flash sur l'électroménager en Algérie : Réfrigérateurs, Lave-linge, Climatiseurs, TV QLED, Cuisinières avec garantie selon la marque.",
};

export default function PromotionsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Header />

      <main className="flex-1">
        <PromotionsPageClient />
      </main>

      <Footer />

      <CartDrawer />
      <FavoritesDrawer />
      <Toast />
    </div>
  );
}

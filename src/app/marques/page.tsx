import React from "react";
import type { Metadata } from "next";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { BrandsPageClient } from "@/components/brands/BrandsPageClient";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { FavoritesDrawer } from "@/components/cart/FavoritesDrawer";
import { Toast } from "@/components/ui/Toast";

export const metadata: Metadata = {
  title: "Explorez nos marques | Électroménager Monde",
  description:
    "Découvrez nos 20 marques d'électroménager en Algérie : Samsung, LG, Bosch, Condor, Brandt, Whirlpool, Philips, Beko et plus, avec garantie jusqu'à 24 mois selon la marque.",
};

export default function MarquesPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Header />

      <main className="flex-1">
        <BrandsPageClient />
      </main>

      <Footer />

      <CartDrawer />
      <FavoritesDrawer />
      <Toast />
    </div>
  );
}

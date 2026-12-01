import React from "react";
import type { Metadata } from "next";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { FaciliteCheckoutClient } from "@/components/checkout/FaciliteCheckoutClient";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { FavoritesDrawer } from "@/components/cart/FavoritesDrawer";
import { Toast } from "@/components/ui/Toast";

export const metadata: Metadata = {
  title: "Finaliser ma commande avec facilité | Électroménager Monde",
  description:
    "Finalisez votre commande en facilité 3 mois (Formule 3 — 90 jours de versements libres sans intérêt ni majoration, conservation scellée en entrepôt).",
};

export default function CommanderFacilitePage() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Header />

      <main className="flex-1">
        <FaciliteCheckoutClient />
      </main>

      <Footer />

      <CartDrawer />
      <FavoritesDrawer />
      <Toast />
    </div>
  );
}

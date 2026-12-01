import React from "react";
import type { Metadata } from "next";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AdvanceCheckoutClient } from "@/components/checkout/AdvanceCheckoutClient";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { FavoritesDrawer } from "@/components/cart/FavoritesDrawer";
import { Toast } from "@/components/ui/Toast";

export const metadata: Metadata = {
  title: "Finaliser ma commande avec Avance | Électroménager Monde",
  description:
    "Finalisez votre commande avec avance (Formule 2) : réglez votre acompte par BaridiMob en toute sécurité et réservez immédiatement votre produit.",
};

export default function CommanderAvancePage() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Header />

      <main className="flex-1">
        <AdvanceCheckoutClient />
      </main>

      <Footer />

      <CartDrawer />
      <FavoritesDrawer />
      <Toast />
    </div>
  );
}

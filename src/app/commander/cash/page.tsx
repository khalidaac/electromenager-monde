import React from "react";
import type { Metadata } from "next";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CashCheckoutClient } from "@/components/checkout/CashCheckoutClient";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { FavoritesDrawer } from "@/components/cart/FavoritesDrawer";
import { Toast } from "@/components/ui/Toast";

export const metadata: Metadata = {
  title: "Finaliser ma commande Cash (Comptant) | Électroménager Monde",
  description:
    "Finalisez votre commande Cash (Formule 1 sans majoration) avec livraison sécurisée 58 Wilayas : règlement par BaridiMob ou en espèces à la réception.",
};

export default function CommanderCashPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Header />

      <main className="flex-1">
        <CashCheckoutClient />
      </main>

      <Footer />

      <CartDrawer />
      <FavoritesDrawer />
      <Toast />
    </div>
  );
}

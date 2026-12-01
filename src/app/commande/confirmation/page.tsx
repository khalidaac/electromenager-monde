import React from "react";
import type { Metadata } from "next";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { OrderConfirmationClient } from "@/components/checkout/OrderConfirmationClient";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { FavoritesDrawer } from "@/components/cart/FavoritesDrawer";
import { Toast } from "@/components/ui/Toast";

export const metadata: Metadata = {
  title: "Confirmation de commande | Électroménager Monde",
  description:
    "Votre commande Électroménager Monde est enregistrée. Retrouvez le récapitulatif des articles, le mode de règlement et le protocole de livraison 58 Wilayas.",
};

export default function OrderConfirmationPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Header />

      <main className="flex-1">
        <OrderConfirmationClient />
      </main>

      <Footer />

      <CartDrawer />
      <FavoritesDrawer />
      <Toast />
    </div>
  );
}

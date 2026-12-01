import React from "react";
import type { Metadata } from "next";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { PhonesCategoryClient } from "@/components/categories/PhonesCategoryClient";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { FavoritesDrawer } from "@/components/cart/FavoritesDrawer";
import { Toast } from "@/components/ui/Toast";

export const metadata: Metadata = {
  title: "Téléphones & Smartphones | Électroménager Monde",
  description:
    "Découvrez nos marques de smartphones certifiés en Algérie : Apple, Samsung Galaxy, Xiaomi, Redmi, OPPO, Realme, HONOR, Huawei. 100% neufs scellés, garantie 24 mois.",
};

export default function TelephonesCategoryPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Header />

      <main className="flex-1">
        <PhonesCategoryClient />
      </main>

      <Footer />

      <CartDrawer />
      <FavoritesDrawer />
      <Toast />
    </div>
  );
}

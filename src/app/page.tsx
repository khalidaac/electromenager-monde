import React from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/home/HeroSection";
import { CategoriesSection } from "@/components/home/CategoriesSection";
import { BrandsSection } from "@/components/home/BrandsSection";
import { PaymentOptionsSection } from "@/components/home/PaymentOptionsSection";
import { PromotionsSection } from "@/components/home/PromotionsSection";
import { WhyChooseUsSection } from "@/components/home/WhyChooseUsSection";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { FavoritesDrawer } from "@/components/cart/FavoritesDrawer";
import { Toast } from "@/components/ui/Toast";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Header />

      <main className="flex-1">
        <HeroSection />
        <CategoriesSection />
        <BrandsSection />
        <PaymentOptionsSection />
        <PromotionsSection />
        <WhyChooseUsSection />
      </main>

      <Footer />

      <CartDrawer />
      <FavoritesDrawer />
      <Toast />
    </div>
  );
}

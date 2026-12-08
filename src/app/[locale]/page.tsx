import React from "react";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/home/HeroSection";
import { AboutBrandSection } from "@/components/home/AboutBrandSection";
import { CategoriesSection } from "@/components/home/CategoriesSection";
import { BrandsSection } from "@/components/home/BrandsSection";
import { PaymentOptionsSection } from "@/components/home/PaymentOptionsSection";
import { PromotionsSection } from "@/components/home/PromotionsSection";
import { WhyChooseUsSection } from "@/components/home/WhyChooseUsSection";
import { StoreLocationSection } from "@/components/home/StoreLocationSection";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { FavoritesDrawer } from "@/components/cart/FavoritesDrawer";
import { Toast } from "@/components/ui/Toast";
import { routing } from "@/i18n/routing";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const safeLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;
  setRequestLocale(safeLocale);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Header />

      <main className="flex-1">
        <HeroSection />
        <AboutBrandSection />
        <CategoriesSection />
        <BrandsSection />
        <PaymentOptionsSection />
        <PromotionsSection />
        <WhyChooseUsSection />
        <StoreLocationSection />
      </main>

      <Footer />

      <CartDrawer />
      <FavoritesDrawer />
      <Toast />
    </div>
  );
}

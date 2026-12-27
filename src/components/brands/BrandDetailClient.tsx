"use client";

import React, { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  ArrowLeftRight,
  ArrowRight,
  CheckCircle2,
  Flame,
  LayoutGrid,
  MessageCircle,
  Phone,
  Refrigerator,
  ShoppingCart,
  Snowflake,
  Sparkles,
  Tv,
  Waves,
  Wind,
  X,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import type {
  BrandCategoryTab,
  BrandCatalogItem,
  BrandDetailConfig,
  BrandOfferItem,
} from "@/data/brandDetails";
import { toStoreProduct } from "@/data/brandDetails";
import { formatLocalizedPriceDA } from "@/lib/i18n/localize";
import { useStore } from "@/context/StoreContext";
import { useCatalog } from "@/context/CatalogContext";
import { BrandLogoMark } from "./BrandLogoMark";
import { resolveProductWarranty } from "@/data/warranty";

function CategoryTabIcon({ iconKey }: { iconKey: BrandCategoryTab["iconKey"] }) {
  switch (iconKey) {
    case "fridge":
      return <Refrigerator className="h-4 w-4" />;
    case "tv":
      return <Tv className="h-4 w-4" />;
    case "washer":
      return <Waves className="h-4 w-4" />;
    case "ac":
      return <Snowflake className="h-4 w-4" />;
    case "oven":
      return <Flame className="h-4 w-4" />;
    case "vacuum":
      return <Wind className="h-4 w-4" />;
  }
}

export function BrandDetailClient({ config }: { config: BrandDetailConfig }) {
  const t = useTranslations("BrandsPage");
  const tCommon = useTranslations("Common");
  const tCart = useTranslations("Cart");
  const locale = useLocale() as AppLocale;
  const { brand, heroBadge, heroTitle, heroDescription, heroImage, categories, otherBrands } =
    config;
  const { addToCart } = useStore();
  const { adminProducts, adminPromotions } = useCatalog();

  const liveProducts = useMemo<BrandCatalogItem[]>(() => {
    return adminProducts
      .filter((p) => p.brandSlug === brand.slug)
      .map((p) => ({
        id: p.id,
        name: p.name,
        brandName: p.brand,
        brandSlug: p.brandSlug,
        categorySlug: p.categorySlug,
        specsLine: (p.highlights ?? []).slice(0, 3).join(" • "),
        topBadge: p.badgeLabel || p.categoryName,
        topBadgeTone: p.isPromo ? "emerald" : "neutral",
        stockLabel: p.inStock && p.stockQuantity > 0 ? "En stock" : "Rupture de stock",
        cashPriceDZD: p.priceDA,
        installmentPriceDZD: Math.round(p.priceDA * 1.25),
        image: p.image,
      }));
  }, [adminProducts, brand.slug]);

  const offers = useMemo<BrandOfferItem[]>(() => {
    return adminPromotions
      .filter(
        (pr) =>
          pr.brand.toLowerCase() === brand.displayName.toLowerCase() ||
          pr.brand.toLowerCase() === brand.slug
      )
      .map((pr) => ({
        id: pr.id,
        badge: `-${pr.discountPercent}%`,
        badgeTone: "red",
        departmentLabel: pr.categoryName,
        name: pr.title,
        specsLine: (pr.highlights ?? []).slice(0, 3).join(" • "),
        cashPriceDZD: pr.promoPriceDA,
        installmentPriceDZD: Math.round(pr.promoPriceDA * 1.25),
        image: pr.image,
        categorySlug: pr.categoryKey,
      }));
  }, [adminPromotions, brand.displayName, brand.slug]);

  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [quickViewItem, setQuickViewItem] = useState<BrandCatalogItem | null>(null);

  const visibleProducts = useMemo(() => {
    if (!selectedCategory) return liveProducts;
    return liveProducts.filter((p) => p.categorySlug === selectedCategory);
  }, [liveProducts, selectedCategory]);

  const handleQuickAdd = (item: BrandCatalogItem | (typeof offers)[number]) => {
    addToCart(toStoreProduct(item, brand));
  };

  return (
    <div className="bg-[#F8FAFC]">
      {/* 1. Hero Marque */}
      <section className="border-b border-slate-200/70 bg-white py-8 sm:py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Gauche */}
            <div className="lg:col-span-6 space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-2xl font-black tracking-wide text-[#0B1528] sm:text-3xl">
                  {brand.wordmark}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  {heroBadge}
                </span>
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight text-[#0B1528] sm:text-4xl">
                {heroTitle}
              </h1>

              <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
                {heroDescription}
              </p>
            </div>

            {/* Droite : Visuel encadré */}
            <div className="lg:col-span-6">
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-lg">
                <img
                  src={heroImage}
                  alt={`Présentation ${brand.displayName}`}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1528]/60 via-transparent to-transparent" />

                <span className="absolute left-3 bottom-3 rounded-lg bg-[#0B1528]/85 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur-xs">
                  Livraison 58 Wilayas • SAV Officiel
                </span>
                <span className="absolute right-3 bottom-3 rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-bold text-white shadow-xs">
                  58 Wilayas
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Explorer {Marque} par catégorie */}
      <section className="mx-auto max-w-7xl px-4 pt-9 pb-6 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-base font-extrabold text-[#0B1528] sm:text-lg">
            Explorer {brand.displayName} par catégorie
          </h2>
          {selectedCategory && (
            <button
              type="button"
              onClick={() => setSelectedCategory(null)}
              className="text-xs font-bold text-emerald-600 hover:underline cursor-pointer"
            >
              Réinitialiser le filtre
            </button>
          )}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat.slug;
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() =>
                  setSelectedCategory(isSelected ? null : cat.slug)
                }
                className={`group flex flex-col items-start rounded-xl border bg-white p-3.5 text-left transition-all duration-150 hover:-translate-y-0.5 hover:shadow-sm cursor-pointer ${
                  isSelected
                    ? "border-emerald-600 ring-2 ring-emerald-500/20 shadow-xs"
                    : "border-slate-200/80 hover:border-emerald-500/50"
                }`}
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                  <CategoryTabIcon iconKey={cat.iconKey} />
                </span>
                <span className="mt-2.5 text-xs font-bold leading-snug text-[#0B1528] group-hover:text-emerald-700">
                  {cat.label}
                </span>
                <span className="mt-0.5 text-[10px] font-medium text-slate-400">
                  {cat.subtitle}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Barre titre + Grille Tous les produits {Marque} */}
      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white px-5 py-3.5 shadow-2xs">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <LayoutGrid className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-extrabold text-[#0B1528] sm:text-base">
                Tous les produits {brand.displayName}
              </h2>
              <p className="text-[11px] text-slate-500">
                {visibleProducts.length} modèle{visibleProducts.length > 1 ? "s" : ""} certifié
                {visibleProducts.length > 1 ? "s" : ""} en stock
              </p>
            </div>
          </div>

          {selectedCategory && (
            <button
              type="button"
              onClick={() => setSelectedCategory(null)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              Afficher tout ({liveProducts.length})
            </button>
          )}
        </div>

        {visibleProducts.length > 0 ? (
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {visibleProducts.map((item) => (
                <article
                  key={item.id}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-500/40 hover:shadow-md"
                >
                  <div>
                    {/* Ligne badge + comparer */}
                    <div className="mb-2.5 flex items-center justify-between gap-2">
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                          item.topBadgeTone === "emerald"
                            ? "bg-emerald-600 text-white"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {item.topBadge}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setQuickViewItem(item)}
                          aria-label={`Aperçu rapide ${item.name}`}
                          className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-400 hover:text-emerald-600 cursor-pointer"
                        >
                          <ArrowLeftRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Image */}
                    <div className="aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#F4F7FA]">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>

                    {/* Marque + Stock */}
                    <div className="mt-3 flex items-center justify-between gap-2 text-[10px] font-bold">
                      <span className="uppercase tracking-wider text-emerald-600">
                        {item.brandName}
                      </span>
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        {item.stockLabel}
                      </span>
                    </div>

                    {/* Titre & Specs */}
                    <h3 className="mt-1.5 line-clamp-2 min-h-[2.5rem] text-sm font-bold leading-snug text-[#0B1528]">
                      {item.name}
                    </h3>
                    <p className="mt-1 truncate text-[11px] text-slate-400">
                      {item.specsLine}
                    </p>
                  </div>

                  {/* Tarifs Comptant & Facilité + Actions */}
                  <div className="mt-3.5 space-y-2">
                    <div className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2">
                      <span className="block text-[10px] font-medium text-slate-500">
                        {tCart("formula1Title")}
                      </span>
                      <span className="ltr-keep block text-base font-extrabold tracking-tight text-[#0B1528]">
                        {formatLocalizedPriceDA(item.cashPriceDZD, locale)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between rounded-xl border border-emerald-100 bg-emerald-50/75 px-3 py-2">
                      <div className="leading-tight">
                        <span className="block text-[10px] font-bold text-emerald-700">
                          {tCart("formula3Title")}
                        </span>
                      </div>
                      <span className="ltr-keep text-xs font-extrabold text-emerald-800">
                        {formatLocalizedPriceDA(item.installmentPriceDZD, locale)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <Link
                        href={`/produits/${item.id}`}
                        className="flex flex-1 items-center justify-center rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white transition-colors hover:bg-emerald-700"
                      >
                        {tCommon("viewProduct")}
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleQuickAdd(item)}
                        aria-label={tCommon("addToCart")}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-colors hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-700 cursor-pointer"
                      >
                        <ShoppingCart className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-8 text-center">
            <p className="text-sm font-semibold text-slate-700">
              Aucun produit {brand.displayName} dans cette sous-catégorie pour le moment.
            </p>
            <button
              type="button"
              onClick={() => setSelectedCategory(null)}
              className="mt-3 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
            >
              Voir tous les produits {brand.displayName}
            </button>
          </div>
        )}
      </section>

      {/* 4. Les offres {Marque} du moment (3 colonnes) */}
      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <span className="rounded-md bg-emerald-600 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white">
              OFFRES EXCLUSIVES
            </span>
            <h2 className="text-lg font-extrabold text-[#0B1528] sm:text-xl">
              Les offres {brand.displayName} du moment
            </h2>
          </div>

          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
            <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
            Offres limitées selon stock disponible en entrepôt Algérie
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-3">
          {offers.map((offer) => (
              <article
                key={offer.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs transition-shadow hover:shadow-md"
              >
                <div>
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#F4F7FA]">
                    <img
                      src={offer.image}
                      alt={offer.name}
                      className="h-full w-full object-cover"
                    />
                    <span
                      className={`absolute left-3 top-3 rounded-md px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white ${
                        offer.badgeTone === "red"
                          ? "bg-rose-600"
                          : offer.badgeTone === "dark"
                          ? "bg-[#0B1528]"
                          : "bg-emerald-600"
                      }`}
                    >
                      {offer.badge}
                    </span>
                  </div>

                  <span className="mt-3.5 block text-[10px] font-bold uppercase tracking-wider text-emerald-600">
                    {offer.departmentLabel}
                  </span>
                  <h3 className="mt-1 text-sm font-bold leading-snug text-[#0B1528]">
                    {offer.name}
                  </h3>
                  <p className="mt-1 text-[11px] text-slate-400">{offer.specsLine}</p>
                </div>

                <div className="mt-4 space-y-2.5">
                  <div className="rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5 space-y-1">
                    <div className="flex items-baseline justify-between">
                      <span className="text-xs text-slate-500">{tCart("formula1Title")}</span>
                      <span className="ltr-keep text-base font-extrabold text-[#0B1528]">
                        {formatLocalizedPriceDA(offer.cashPriceDZD, locale)}
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between text-xs">
                      <span className="font-semibold text-emerald-700">
                        {tCart("formula3Title")}
                      </span>
                      <span className="ltr-keep font-bold text-emerald-700">
                        {formatLocalizedPriceDA(offer.installmentPriceDZD, locale)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleQuickAdd(offer)}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white transition-colors hover:bg-emerald-700 cursor-pointer"
                    >
                      <ShoppingCart className="h-3.5 w-3.5" />
                      <span>{tCommon("addToCart")}</span>
                    </button>
                    <a
                      href="tel:+213793722648"
                      aria-label="Appeler un conseiller"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:border-emerald-500 hover:text-emerald-600"
                    >
                      <Phone className="h-4 w-4" />
                    </a>
                  </div>
                </div>
              </article>
            ))}
        </div>
      </section>

      {/* 5. Bannière sombre facilité de paiement dédiée à la marque */}
      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl bg-gradient-to-r from-[#0B1528] via-[#0F1F36] to-[#0B2E35] p-7 text-white shadow-xl sm:p-10">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded-full bg-emerald-600 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white">
                  PAIEMENT FACILITÉ (+25%)
                </span>
                <span className="text-xs text-slate-300">
                  Avec dossier simplifié complet
                </span>
              </div>

              <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                Votre électroménager {brand.displayName} en toute facilité
              </h2>

              <p className="text-sm leading-relaxed text-slate-300">
                Payez un acompte initial et le reste en plusieurs versements mensuels clairs et
                transparents. Valable sur tous les réfrigérateurs, téléviseurs et machines à
                laver {brand.displayName} avec dossier simplifié (chèque / engagement).
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <a
                  href="https://wa.me/213793722648"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-xs font-bold text-white shadow-lg shadow-emerald-600/20 hover:bg-emerald-500"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Demander une simulation WhatsApp</span>
                </a>
                <a
                  href="tel:+213793722648"
                  className="inline-flex items-center gap-2 text-xs font-semibold text-slate-200 hover:text-emerald-400"
                >
                  <Phone className="h-4 w-4 text-emerald-400" />
                  <span>Conseiller Facilité : 0793 72 26 48</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="aspect-[16/10] overflow-hidden rounded-2xl border border-white/15 bg-slate-900 shadow-xl">
                <img
                  src={heroImage}
                  alt={`Facilité ${brand.displayName}`}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Découvrez aussi d'autres marques (4 colonnes) */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <h2 className="text-lg font-extrabold text-[#0B1528]">
          Découvrez aussi d&apos;autres marques
        </h2>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {otherBrands.map((other) => (
            <Link
              key={other.id}
              href={`/marques/${other.slug}`}
              className="group flex flex-col items-center rounded-2xl border border-slate-200/80 bg-white p-6 text-center transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-500/40 hover:shadow-md"
            >
              <div className="flex h-12 w-24 items-center justify-center rounded-xl bg-[#F8FAFC] px-3">
                <BrandLogoMark brand={other} compact />
              </div>
              <h3 className="mt-3 text-sm font-bold text-[#0B1528] group-hover:text-emerald-700">
                {other.popularTitle || other.displayName}
              </h3>
              <p className="mt-1 text-[11px] text-slate-500">
                {resolveProductWarranty(other.slug, locale).ruleLabel}
              </p>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-emerald-600">
                Découvrir la marque
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Aperçu rapide modal lors du clic sur "Voir le produit" */}
      {quickViewItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={quickViewItem.name}
        >
          <div
            className="fixed inset-0 bg-slate-900/55 backdrop-blur-xs"
            onClick={() => setQuickViewItem(null)}
          />
          <div className="relative z-10 w-full max-w-xl overflow-hidden rounded-3xl bg-white shadow-2xl">
            <button
              type="button"
              onClick={() => setQuickViewItem(null)}
              aria-label="Fermer l'aperçu"
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-500 shadow-xs hover:text-slate-900 cursor-pointer"
            >
              <X className="h-4.5 w-4.5" />
            </button>

            <div className="aspect-[16/9] w-full bg-slate-100">
              <img
                src={quickViewItem.image}
                alt={quickViewItem.name}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="p-6 space-y-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">
                  {quickViewItem.brandName} • {quickViewItem.stockLabel}
                </span>
                <h3 className="mt-1 text-lg font-extrabold text-[#0B1528]">
                  {quickViewItem.name}
                </h3>
                <p className="mt-1 text-xs text-slate-500">{quickViewItem.specsLine}</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <span className="block text-[10px] font-medium text-slate-500">
                    {tCart("formula1Title")}
                  </span>
                  <span className="ltr-keep text-base font-extrabold text-[#0B1528]">
                    {formatLocalizedPriceDA(quickViewItem.cashPriceDZD, locale)}
                  </span>
                </div>
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                  <span className="block text-[10px] font-bold text-emerald-700">
                    {tCart("formula3Title")}
                  </span>
                  <span className="ltr-keep text-base font-extrabold text-emerald-800">
                    {formatLocalizedPriceDA(quickViewItem.installmentPriceDZD, locale)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  handleQuickAdd(quickViewItem);
                  setQuickViewItem(null);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white hover:bg-emerald-700 cursor-pointer"
              >
                <ShoppingCart className="h-4 w-4" />
                <span>{tCommon("addToCart")}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import React, { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  PackageCheck,
  RotateCcw,
  ShieldCheck,
  ShoppingCart,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { formatLocalizedPriceDA } from "@/lib/i18n/localize";
import { WarrantyBadge } from "@/components/ui/WarrantyBadge";
import {
  smartphoneToStoreProduct,
  type SmartphoneBrandPageData,
  type SmartphoneItem,
} from "@/data/phoneBrandCatalog";
import { useStore } from "@/context/StoreContext";
import { useCatalog } from "@/context/CatalogContext";

const ITEMS_PER_PAGE = 6;

function BrandMiniLogo({ logoType }: { logoType: SmartphoneBrandPageData["brand"]["logoType"] }) {
  switch (logoType) {
    case "apple":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6 text-[#0B1528]" aria-hidden="true">
          <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
        </svg>
      );
    default:
      return (
        <span className="text-xs font-extrabold uppercase tracking-wider text-[#0B1528]">
          {logoType.slice(0, 3)}
        </span>
      );
  }
}

export function PhoneBrandDetailClient({ data }: { data: SmartphoneBrandPageData }) {
  const t = useTranslations("CategoryPages");
  const tCommon = useTranslations("Common");
  const tHeader = useTranslations("Header");
  const locale = useLocale() as AppLocale;
  const { brand } = data;
  const { addToCart } = useStore();
  const { adminProducts } = useCatalog();

  const models = useMemo<SmartphoneItem[]>(() => {
    return adminProducts
      .filter(
        (p) =>
          p.brandSlug === brand.slug &&
          (p.categorySlug === "telephones" ||
            p.categorySlug === "smartphones" ||
            p.categorySlug.includes("teleph"))
      )
      .map((p) => ({
        id: p.id,
        brandSlug: p.brandSlug,
        brandLabel: p.brand,
        name: p.name,
        storage: "128 Go",
        color: p.colors?.[0] || "Noir",
        screenSize: "",
        stockStatus:
          p.stockQuantity <= p.lowStockThreshold ? "Stock limité" : "En stock",
        badge: p.isPromo ? "Promotion" : undefined,
        priceDA: p.priceDA,
        originalPriceDA: p.originalPriceDA,
        image: p.image,
        highlights: p.highlights ?? [],
      }));
  }, [adminProducts, brand.slug]);

  const [storageFilter, setStorageFilter] = useState<string>("Tous");
  const [promoOnly, setPromoOnly] = useState(false);
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc">("featured");
  const [currentPage, setCurrentPage] = useState(1);
  const [quickView, setQuickView] = useState<SmartphoneItem | null>(null);

  const storageOptions = useMemo(() => {
    const unique = Array.from(new Set(models.map((m) => m.storage)));
    return ["Tous", ...unique];
  }, [models]);

  const filteredModels = useMemo(() => {
    let list = models.filter((m) => {
      if (storageFilter !== "Tous" && m.storage !== storageFilter) return false;
      if (promoOnly && m.badge !== "Promotion") return false;
      return true;
    });

    if (sortBy === "price-asc") {
      list = [...list].sort((a, b) => a.priceDA - b.priceDA);
    } else if (sortBy === "price-desc") {
      list = [...list].sort((a, b) => b.priceDA - a.priceDA);
    }
    return list;
  }, [models, storageFilter, promoOnly, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredModels.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedModels = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE;
    return filteredModels.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredModels, safePage]);

  const handleStorageChange = (opt: string) => {
    setStorageFilter(opt);
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleAddSmartphone = (item: SmartphoneItem) => {
    addToCart(smartphoneToStoreProduct(item));
  };

  return (
    <div className="bg-[#F8FAFC] min-h-[70vh]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Fil d'Ariane propre */}
        <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <Link href="/" className="hover:text-emerald-600 transition-colors">
            {tHeader("navHome")}
          </Link>
          <span>/</span>
          <Link href="/categories" className="hover:text-emerald-600 transition-colors">
            {tHeader("navCategories")}
          </Link>
          <span>/</span>
          <Link
            href="/categories/telephones"
            className="hover:text-emerald-600 transition-colors"
          >
            {t("phonesTitle")}
          </Link>
          <span>/</span>
          <span className="font-semibold text-[#0B1528]">{brand.name}</span>
        </nav>

        {/* En-tête Marque */}
        <div className="flex flex-col gap-5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-slate-200/80 bg-[#F8FAFC]">
              <BrandMiniLogo logoType={brand.logoType} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-extrabold tracking-tight text-[#0B1528] sm:text-3xl">
                  {brand.name}
                </h1>
                <WarrantyBadge
                  warrantyInput={brand.slug}
                  locale={locale}
                  variant="rule"
                  className="rounded-full px-2.5 py-1 text-[11px]"
                />
              </div>
              <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                <span className="font-semibold text-slate-700">
                  {t("listingCount", { count: filteredModels.length })}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50/70 border border-emerald-100 rounded-xl px-3.5 py-2.5 shrink-0">
            <PackageCheck className="h-4 w-4 text-emerald-600" />
            <span>{tCommon("wilayas58")}</span>
          </div>
        </div>

        {/* Barre de filtres & tri */}
        <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 mr-1 text-xs font-bold text-slate-600">
              <SlidersHorizontal className="h-3.5 w-3.5 text-emerald-600" />
              Capacité :
            </span>
            {storageOptions.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => handleStorageChange(opt)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  storageFilter === opt
                    ? "bg-[#0B1528] text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {opt}
              </button>
            ))}

            <button
              type="button"
              onClick={() => {
                setPromoOnly((v) => !v);
                setCurrentPage(1);
              }}
              className={`ml-1 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                promoOnly
                  ? "border-rose-500 bg-rose-50 text-rose-700"
                  : "border-slate-200 bg-white text-slate-600 hover:border-rose-300"
              }`}
            >
              Promotions uniquement
            </button>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <label htmlFor="phone-sort" className="text-xs font-medium text-slate-500">
              Trier par :
            </label>
            <select
              id="phone-sort"
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value as typeof sortBy);
                setCurrentPage(1);
              }}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 focus:border-emerald-500 focus:outline-none"
            >
              <option value="featured">Populaires &amp; Nouveautés</option>
              <option value="price-asc">Prix croissant</option>
              <option value="price-desc">Prix décroissant</option>
            </select>
          </div>
        </div>

        {/* Grille Produits 3 colonnes parfaitement alignée (zéro chevauchement) */}
        {paginatedModels.length > 0 ? (
          <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {paginatedModels.map((item) => {
              const monthly3x = Math.round(item.priceDA / 3);

              return (
                <article
                  key={item.id}
                  className="group flex h-full flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs transition-all duration-200 hover:-translate-y-1 hover:border-emerald-500/40 hover:shadow-lg"
                >
                  <div>
                    {/* Ligne supérieure uniforme : Marque + Badge statut */}
                    <div className="mb-3 flex items-center justify-between gap-2 min-h-[24px]">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                        {item.brandLabel}
                      </span>
                      {item.badge ? (
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white ${
                            item.badge === "Promotion" ? "bg-rose-600" : "bg-[#0B1528]"
                          }`}
                        >
                          {item.badge}
                        </span>
                      ) : (
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-semibold text-slate-500">
                          Certifié
                        </span>
                      )}
                    </div>

                    {/* Zone image uniforme */}
                    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#F4F7FA]">
                      <img
                        src={item.image}
                        alt={`${item.brandLabel} ${item.name}`}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>

                    {/* Titre & caractéristiques */}
                    <h2 className="mt-4 text-lg font-extrabold tracking-tight text-[#0B1528] group-hover:text-emerald-700 transition-colors">
                      {item.name}
                    </h2>
                    <p className="mt-1 text-xs font-medium text-slate-500">
                      {item.storage} • {item.color} • {item.screenSize}
                    </p>

                    {/* Statut stock */}
                    <div className="mt-2.5 flex items-center gap-1.5 text-xs font-semibold">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          item.stockStatus === "En stock"
                            ? "bg-emerald-500"
                            : "bg-amber-500"
                        }`}
                      />
                      <span
                        className={
                          item.stockStatus === "En stock"
                            ? "text-emerald-700"
                            : "text-amber-700"
                        }
                      >
                        {item.stockStatus}
                      </span>
                    </div>
                  </div>

                  {/* Bloc Prix & Boutons toujours alignés en bas */}
                  <div className="mt-4 border-t border-slate-100 pt-4 space-y-3">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div className="flex items-baseline gap-2">
                        <span className="ltr-keep text-xl font-extrabold tracking-tight text-[#0B1528]">
                          {formatLocalizedPriceDA(item.priceDA, locale)}
                        </span>
                        {item.originalPriceDA && (
                          <span className="ltr-keep text-xs font-medium text-slate-400 line-through">
                            {formatLocalizedPriceDA(item.originalPriceDA, locale)}
                          </span>
                        )}
                      </div>
                      <span className="ltr-keep text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                        3× {formatLocalizedPriceDA(monthly3x, locale)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Link
                        href={`/produits/${item.id}`}
                        className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white transition-colors hover:bg-emerald-700"
                      >
                        <span>{tCommon("viewProduct")}</span>
                        <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                      </Link>

                      <button
                        type="button"
                        onClick={() => handleAddSmartphone(item)}
                        aria-label={tCommon("addToCart")}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-colors hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-700 cursor-pointer"
                      >
                        <ShoppingCart className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <p className="text-base font-bold text-slate-800">
              Aucun modèle ne correspond à ces critères
            </p>
            <button
              type="button"
              onClick={() => {
                setStorageFilter("Tous");
                setPromoOnly(false);
                setSortBy("featured");
                setCurrentPage(1);
              }}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Réinitialiser les filtres
            </button>
          </div>
        )}

        {/* Pagination ordonnée et fonctionnelle (< 1 2 >) */}
        {totalPages > 1 && (
          <nav
            aria-label="Pagination des modèles"
            className="mt-10 flex items-center justify-center gap-2"
          >
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => handlePageChange(safePage - 1)}
              aria-label="Page précédente"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
              <button
                key={pageNum}
                type="button"
                onClick={() => handlePageChange(pageNum)}
                aria-current={safePage === pageNum ? "page" : undefined}
                className={`flex h-9 min-w-9 items-center justify-center rounded-lg border px-3 text-xs font-bold transition-colors cursor-pointer ${
                  safePage === pageNum
                    ? "border-emerald-600 bg-emerald-600 text-white shadow-xs"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {pageNum}
              </button>
            ))}

            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => handlePageChange(safePage + 1)}
              aria-label="Page suivante"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </nav>
        )}
      </div>

      {/* Modal aperçu rapide du smartphone */}
      {quickView && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={quickView.name}
        >
          <div
            className="fixed inset-0 bg-slate-900/55 backdrop-blur-xs"
            onClick={() => setQuickView(null)}
          />
          <div className="relative z-10 w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl">
            <button
              type="button"
              onClick={() => setQuickView(null)}
              aria-label="Fermer l'aperçu"
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-500 shadow-xs hover:text-slate-900 cursor-pointer"
            >
              <X className="h-4.5 w-4.5" />
            </button>

            <div className="aspect-[16/10] w-full bg-[#F4F7FA]">
              <img
                src={quickView.image}
                alt={quickView.name}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="p-6 space-y-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-600">
                    {quickView.brandLabel}
                  </span>
                  <span className="text-xs text-slate-400">•</span>
                  <span className="text-xs font-semibold text-slate-600">
                    {quickView.stockStatus}
                  </span>
                </div>
                <h3 className="mt-1 text-xl font-extrabold text-[#0B1528]">
                  {quickView.name}
                </h3>
                <p className="mt-1 text-xs font-medium text-slate-500">
                  {quickView.storage} • {quickView.color} • Écran {quickView.screenSize}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {quickView.highlights.map((h) => (
                  <span
                    key={h}
                    className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700"
                  >
                    {h}
                  </span>
                ))}
              </div>

              <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div>
                  <span className="block text-[10px] font-medium text-slate-500">
                    Prix Comptant TTC
                  </span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-xl font-extrabold text-[#0B1528]" dir="ltr">
                      {formatLocalizedPriceDA(quickView.priceDA, locale)}
                    </span>
                    {quickView.originalPriceDA && (
                      <span className="text-xs text-slate-400 line-through" dir="ltr">
                        {formatLocalizedPriceDA(quickView.originalPriceDA, locale)}
                      </span>
                    )}
                  </div>
                </div>
                <div className="text-end">
                  <span className="block text-[10px] font-bold text-emerald-700">
                    3 mois sans intérêt
                  </span>
                  <span className="text-xs font-extrabold text-emerald-800" dir="ltr">
                    {formatLocalizedPriceDA(Math.round(quickView.priceDA / 3), locale)} / mois
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  handleAddSmartphone(quickView);
                  setQuickView(null);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white hover:bg-emerald-700 cursor-pointer"
              >
                <ShoppingCart className="h-4 w-4" />
                <span>Ajouter au panier</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

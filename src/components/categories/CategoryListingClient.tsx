"use client";

import React, { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ShoppingCart,
  X,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import {
  formatLocalizedPriceDA,
  localizeCategory,
  localizeProduct,
} from "@/lib/i18n/localize";
import {
  categoryItemToStoreProduct,
  type CategoryListingData,
  type CategoryListingItem,
} from "@/data/categoryListings";
import { useStore } from "@/context/StoreContext";
import { useCatalog } from "@/context/CatalogContext";

const ITEMS_PER_PAGE = 8;

export function CategoryListingClient({ data }: { data: CategoryListingData }) {
  const t = useTranslations("CategoryPages");
  const tCommon = useTranslations("Common");
  const tCart = useTranslations("Cart");
  const locale = useLocale() as AppLocale;

  const { category, subtitle, subFilters } = data;
  const localizedCat = localizeCategory(category, locale);
  const { addToCart } = useStore();
  const { adminProducts } = useCatalog();

  const liveItems = useMemo<CategoryListingItem[]>(() => {
    return adminProducts
      .filter((p) => p.categorySlug === category.slug)
      .map((p) => ({
        id: p.id,
        brand: p.brand,
        name: p.name,
        specsLine: (p.highlights ?? []).slice(0, 3).join(" • "),
        subCategorySlug: p.subCategorySlug || p.brandSlug,
        stockBadge: p.inStock && p.stockQuantity > 0 ? "En stock" : "Rupture de stock",
        imageBadge: p.badgeLabel || (p.warrantyMonths ? `GARANTIE ${p.warrantyMonths}M` : "OFFICIEL"),
        imageBadgeTone: p.isPromo ? "emerald" : "dark",
        cashPriceDZD: p.priceDA,
        installmentPriceDZD: Math.round(p.priceDA * 1.25),
        monthlyDZD: p.monthlyPriceDA || Math.round(p.priceDA / 3),
        image: p.image,
        categorySlug: p.categorySlug,
        highlights: p.highlights ?? [],
      }));
  }, [adminProducts, category.slug]);

  const [activeSubFilter, setActiveSubFilter] = useState<string>("tous");
  const [currentPage, setCurrentPage] = useState(1);
  const [quickViewItem, setQuickViewItem] = useState<CategoryListingItem | null>(null);

  const filteredItems = useMemo(() => {
    if (activeSubFilter === "tous") return liveItems;
    return liveItems.filter((item) => item.subCategorySlug === activeSubFilter);
  }, [liveItems, activeSubFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedItems = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE;
    return filteredItems.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredItems, safePage]);

  const handleFilterChange = (slug: string) => {
    setActiveSubFilter(slug);
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleAddItem = (item: CategoryListingItem) => {
    addToCart(categoryItemToStoreProduct(item, category.name));
  };

  return (
    <div className="bg-white">
      {/* En-tête de catégorie + sous-filtres */}
      <section className="mx-auto max-w-7xl px-4 pt-8 pb-5 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-[#0B1528] sm:text-4xl">
          {localizedCat.name}
        </h1>
        <p className="mt-1.5 text-sm text-slate-500">
          {locale === "fr" ? subtitle : localizedCat.description}
        </p>

        {/* Barre de sous-catégories */}
        <div className="mt-5 flex flex-wrap items-center gap-2 border-b border-slate-200/80 pb-5">
          {subFilters.map((filter) => {
            const isActive = activeSubFilter === filter.slug;
            const filterLabel =
              filter.slug === "tous" ? t("allBrandsFilter") : filter.label;
            return (
              <button
                key={filter.slug}
                type="button"
                onClick={() => handleFilterChange(filter.slug)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  isActive
                    ? "bg-emerald-600 text-white shadow-xs"
                    : "bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-[#0B1528]"
                }`}
              >
                {filterLabel}
              </button>
            );
          })}
        </div>

        {/* Compteur produits */}
        <div className="mt-5 flex items-center justify-between text-xs">
          <p className="text-slate-500">
            <span className="font-bold text-[#0B1528]">{t("seeAllProducts")}</span> •{" "}
            {t("listingCount", { count: filteredItems.length })}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-2.5 sm:gap-5 lg:grid-cols-4">
          {paginatedItems.map((item) => {
            const storeProd = localizeProduct(
              categoryItemToStoreProduct(item, localizedCat.name),
              locale
            );
            return (
              <article
                key={item.id}
                className="group flex h-full flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-2.5 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-500/40 hover:shadow-md sm:p-4"
              >
                <div>
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                      {tCommon("inStock")}
                    </span>
                  </div>

                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#F4F7FA]">
                    <img
                      src={item.image}
                      alt={storeProd.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span
                      className={`absolute bottom-2.5 start-2.5 rounded px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-white ${
                        item.imageBadgeTone === "emerald"
                          ? "bg-emerald-600"
                          : item.imageBadgeTone === "slate"
                            ? "bg-slate-700"
                            : "bg-[#0B1528]"
                      }`}
                    >
                      {item.imageBadge}
                    </span>
                  </div>

                  <span dir="ltr" className="mt-2.5 block text-[10px] font-bold uppercase tracking-wider text-slate-400 sm:mt-3.5">
                    {item.brand}
                  </span>
                  <h2 className="mt-1 line-clamp-2 min-h-[2.25rem] text-xs font-bold leading-snug text-[#0B1528] group-hover:text-emerald-700 transition-colors sm:min-h-[2.5rem] sm:text-sm">
                    {storeProd.name}
                  </h2>
                  <p className="mt-1 truncate text-[10px] text-slate-400 sm:text-[11px]">
                    {item.specsLine}
                  </p>
                </div>

                <div className="mt-3 space-y-2 sm:mt-4 sm:space-y-2.5">
                  <div className="ltr-keep text-base font-extrabold tracking-tight text-[#0B1528] sm:text-xl">
                    {formatLocalizedPriceDA(item.cashPriceDZD, locale)}
                  </div>

                  <div className="flex items-center gap-1 text-[9px] font-semibold text-emerald-700 sm:gap-1.5 sm:text-[10px]">
                    <CheckCircle2 className="h-3 w-3 text-emerald-600 shrink-0 sm:h-3.5 sm:w-3.5" />
                    <span className="truncate">{tCart("proceedFormula3")}</span>
                  </div>

                  <Link
                    href={`/produits/${item.id}`}
                    className="flex w-full items-center justify-center gap-1 rounded-xl bg-emerald-600 py-2 text-[11px] font-bold text-white transition-colors hover:bg-emerald-700 sm:gap-1.5 sm:py-2.5 sm:text-xs"
                  >
                    <span>{tCommon("viewProduct")}</span>
                    <ArrowRight className="h-3 w-3 sm:h-3.5 sm:w-3.5 rtl:rotate-180" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>

        {totalPages > 1 && (
          <nav
            aria-label="Pagination"
            className="mt-10 flex items-center justify-center gap-2"
          >
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => handlePageChange(safePage - 1)}
              aria-label="Previous"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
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
              aria-label="Next"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronRight className="h-4 w-4 rtl:rotate-180" />
            </button>
          </nav>
        )}
      </section>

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
          <div className="relative z-10 w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl">
            <button
              type="button"
              onClick={() => setQuickViewItem(null)}
              aria-label={tCommon("close")}
              className="absolute end-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-500 shadow-xs hover:text-slate-900 cursor-pointer"
            >
              <X className="h-4.5 w-4.5" />
            </button>

            <div className="aspect-[16/10] w-full bg-[#F4F7FA]">
              <img
                src={quickViewItem.image}
                alt={quickViewItem.name}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="p-6 space-y-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">
                  {quickViewItem.brand} • {tCommon("inStock")}
                </span>
                <h3 className="mt-1 text-lg font-extrabold text-[#0B1528]">
                  {quickViewItem.name}
                </h3>
                <p className="mt-1 text-xs text-slate-500">{quickViewItem.specsLine}</p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <span className="block text-[10px] font-medium text-slate-500">
                  {tCart("formula1Title")}
                </span>
                <span className="ltr-keep text-base font-extrabold text-[#0B1528]">
                  {formatLocalizedPriceDA(quickViewItem.cashPriceDZD, locale)}
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  handleAddItem(quickViewItem);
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

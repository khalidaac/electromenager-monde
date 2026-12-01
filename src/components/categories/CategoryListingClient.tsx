"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ShoppingCart,
  X,
} from "lucide-react";
import { formatPriceDZD } from "@/data/brandDetails";
import {
  categoryItemToStoreProduct,
  type CategoryListingData,
  type CategoryListingItem,
} from "@/data/categoryListings";
import { useStore } from "@/context/StoreContext";

const ITEMS_PER_PAGE = 8;

export function CategoryListingClient({ data }: { data: CategoryListingData }) {
  const { category, subtitle, subFilters, items } = data;
  const { addToCart } = useStore();

  const [activeSubFilter, setActiveSubFilter] = useState<string>("tous");
  const [currentPage, setCurrentPage] = useState(1);
  const [quickViewItem, setQuickViewItem] = useState<CategoryListingItem | null>(null);

  const filteredItems = useMemo(() => {
    if (activeSubFilter === "tous") return items;
    return items.filter((item) => item.subCategorySlug === activeSubFilter);
  }, [items, activeSubFilter]);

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
          {category.name}
        </h1>
        <p className="mt-1.5 text-sm text-slate-500">{subtitle}</p>

        {/* Barre de sous-catégories */}
        <div className="mt-5 flex flex-wrap items-center gap-2 border-b border-slate-200/80 pb-5">
          {subFilters.map((filter) => {
            const isActive = activeSubFilter === filter.slug;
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
                {filter.label}
              </button>
            );
          })}
        </div>

        {/* Compteur produits */}
        <div className="mt-5 flex items-center justify-between text-xs">
          <p className="text-slate-500">
            <span className="font-bold text-[#0B1528]">Tous les produits</span> •{" "}
            {filteredItems.length} article{filteredItems.length > 1 ? "s" : ""} répertorié
            {filteredItems.length > 1 ? "s" : ""}
          </p>
        </div>
      </section>

      {/* Grille 4 colonnes x 2 lignes */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {paginatedItems.map((item) => (
              <article
                key={item.id}
                className="group flex h-full flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-500/40 hover:shadow-md"
              >
                <div>
                  {/* Top row : badge stock vert clair */}
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                      {item.stockBadge}
                    </span>
                  </div>

                  {/* Zone image avec badge bas-gauche */}
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#F4F7FA]">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span
                      className={`absolute bottom-2.5 left-2.5 rounded px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-white ${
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

                  {/* Marque + Titre + Specs */}
                  <span className="mt-3.5 block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {item.brand}
                  </span>
                  <h2 className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm font-bold leading-snug text-[#0B1528] group-hover:text-emerald-700 transition-colors">
                    {item.name}
                  </h2>
                  <p className="mt-1 truncate text-[11px] text-slate-400">
                    {item.specsLine}
                  </p>
                </div>

                {/* Prix Comptant + CTA */}
                <div className="mt-4 space-y-2.5">
                  <div className="text-xl font-extrabold tracking-tight text-[#0B1528]">
                    {formatPriceDZD(item.cashPriceDZD)}
                  </div>

                  <div className="flex items-center gap-1.5 text-[10px] font-semibold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    <span>Achat en facilité disponible</span>
                  </div>

                  <Link
                    href={`/produits/${item.id}`}
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white transition-colors hover:bg-emerald-700"
                  >
                    <span>Voir le produit</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            ))}
        </div>

        {/* Pagination ordonnée (< 1 2 >) */}
        {totalPages > 1 && (
          <nav
            aria-label="Pagination des produits"
            className="mt-10 flex items-center justify-center gap-2"
          >
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => handlePageChange(safePage - 1)}
              aria-label="Page précédente"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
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
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </nav>
        )}
      </section>

      {/* Modal aperçu rapide du produit */}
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
              aria-label="Fermer l'aperçu"
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-500 shadow-xs hover:text-slate-900 cursor-pointer"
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
                  {quickViewItem.brand} • {quickViewItem.stockBadge}
                </span>
                <h3 className="mt-1 text-lg font-extrabold text-[#0B1528]">
                  {quickViewItem.name}
                </h3>
                <p className="mt-1 text-xs text-slate-500">{quickViewItem.specsLine}</p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <span className="block text-[10px] font-medium text-slate-500">
                  Paiement Comptant
                </span>
                <span className="text-base font-extrabold text-[#0B1528]">
                  {formatPriceDZD(quickViewItem.cashPriceDZD)}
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
                <span>Ajouter au panier</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

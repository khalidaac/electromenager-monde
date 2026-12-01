"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Flame, RotateCcw, SlidersHorizontal } from "lucide-react";
import { BRANDS, CATEGORIES, PRODUCTS } from "@/data/catalog";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "./ProductCard";

export function PromotionsSection() {
  const {
    searchQuery,
    setSearchQuery,
    activeCategoryFilter,
    setActiveCategoryFilter,
    activeBrandFilter,
    setActiveBrandFilter,
  } = useStore();

  // Compte à rebours dynamique (2j 14h 25m)
  const [secondsLeft, setSecondsLeft] = useState(2 * 86400 + 14 * 3600 + 25 * 60);

  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 2 * 86400 + 14 * 3600 + 25 * 60));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const days = String(Math.floor(secondsLeft / 86400)).padStart(2, "0");
  const hours = String(Math.floor((secondsLeft % 86400) / 3600)).padStart(2, "0");
  const minutes = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, "0");

  const promoProducts = useMemo(() => PRODUCTS.filter((p) => p.isPromo), []);

  const hasActiveFilter =
    Boolean(searchQuery.trim()) ||
    Boolean(activeCategoryFilter) ||
    Boolean(activeBrandFilter);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PRODUCTS.filter((product) => {
      if (activeCategoryFilter && product.categorySlug !== activeCategoryFilter) {
        return false;
      }
      if (activeBrandFilter && product.brandSlug !== activeBrandFilter) {
        return false;
      }
      if (
        q &&
        !product.name.toLowerCase().includes(q) &&
        !product.brand.toLowerCase().includes(q) &&
        !product.categoryName.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [searchQuery, activeCategoryFilter, activeBrandFilter]);

  const activeFilterLabel = useMemo(() => {
    const parts: string[] = [];
    if (activeCategoryFilter) {
      const cat = CATEGORIES.find((c) => c.slug === activeCategoryFilter);
      if (cat) parts.push(`Catégorie : ${cat.name}`);
    }
    if (activeBrandFilter) {
      const brand = BRANDS.find((b) => b.slug === activeBrandFilter);
      if (brand) parts.push(`Marque : ${brand.name}`);
    }
    if (searchQuery.trim()) {
      parts.push(`Recherche : « ${searchQuery.trim()} »`);
    }
    return parts.join(" • ");
  }, [activeCategoryFilter, activeBrandFilter, searchQuery]);

  return (
    <section id="promotions" className="mx-auto max-w-6xl px-4 py-9 sm:px-6 lg:px-8">
      {/* En-tête Promotions */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
              <Flame className="h-3 w-3" />
              OFFRES FLASH
            </span>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              STOCK LIMITÉ
            </span>
          </div>
          <h2 className="mt-1.5 text-xl font-extrabold tracking-tight text-[#0B1528] sm:text-2xl">
            Promotions du Moment
          </h2>
        </div>

        {/* Compte à rebours */}
        <div className="inline-flex items-center gap-2.5 self-start rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2 sm:self-auto">
          <span className="text-xs font-semibold text-slate-600">Se termine dans :</span>
          <div className="flex items-center gap-1.5 font-mono text-xs font-extrabold">
            <span className="rounded-lg bg-white px-2 py-1 text-rose-600 shadow-2xs border border-slate-200/80">
              {days}j
            </span>
            <span className="text-slate-400">:</span>
            <span className="rounded-lg bg-white px-2 py-1 text-rose-600 shadow-2xs border border-slate-200/80">
              {hours}h
            </span>
            <span className="text-slate-400">:</span>
            <span className="rounded-lg bg-white px-2 py-1 text-rose-600 shadow-2xs border border-slate-200/80">
              {minutes}m
            </span>
          </div>
        </div>
      </div>

      {/* Grille 4 produits en promotion */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {promoProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {/* Bouton centré vers la page promotions */}
      <div className="mt-7 flex justify-center">
        <Link
          href="/promotions"
          className="inline-flex items-center gap-2 rounded-xl border border-emerald-600 bg-white px-5 py-2.5 text-xs font-bold text-emerald-700 transition-all hover:bg-emerald-50 sm:text-sm"
        >
          <span>Voir toutes les promotions</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Aperçu dynamique lorsque l'utilisateur recherche ou filtre par catégorie/marque */}
      {hasActiveFilter && (
        <div
          id="catalogue-apercu"
          className="mt-12 rounded-3xl border border-emerald-200 bg-emerald-50/40 p-6 sm:p-8"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
                <SlidersHorizontal className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-[#0B1528]">
                  Sélection filtrée ({filteredProducts.length} appareil
                  {filteredProducts.length > 1 ? "s" : ""})
                </h3>
                <p className="text-xs font-medium text-emerald-800">{activeFilterLabel}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setActiveCategoryFilter(null);
                setActiveBrandFilter(null);
                setSearchQuery("");
              }}
              className="inline-flex items-center gap-1.5 self-start rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer sm:self-auto"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Réinitialiser les filtres
            </button>
          </div>

          {filteredProducts.length > 0 ? (
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-8 text-center">
              <p className="text-sm font-semibold text-slate-700">
                Aucun appareil disponible pour ce filtre pour le moment.
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Essayez une autre catégorie, une autre marque ou réinitialisez la recherche.
              </p>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

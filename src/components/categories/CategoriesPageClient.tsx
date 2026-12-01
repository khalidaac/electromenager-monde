"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  CreditCard,
  Flame,
  LayoutGrid,
  Refrigerator,
  RotateCcw,
  Search,
  Snowflake,
  Tv,
  Waves,
  X,
} from "lucide-react";
import { ALL_CATEGORIES, PRODUCTS } from "@/data/catalog";
import { ProductCard } from "@/components/home/ProductCard";

const QUICK_ACCESS_ITEMS = [
  { label: "Téléviseurs", slug: "televiseurs", icon: Tv },
  { label: "Réfrigérateurs", slug: "refrigerateurs", icon: Refrigerator },
  { label: "Lave-linge", slug: "machines-a-laver", icon: Waves },
  { label: "Climatiseurs", slug: "climatiseurs", icon: Snowflake },
  { label: "Cuisinières & Fours", slug: "cuisinieres", icon: Flame },
];

export function CategoriesPageClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialUnivers = searchParams?.get("univers") ?? null;
  const [categoryQuery, setCategoryQuery] = useState("");
  const [selectedSlug, setSelectedSlug] = useState<string | null>(initialUnivers);

  useEffect(() => {
    if (initialUnivers) {
      setSelectedSlug(initialUnivers);
    }
  }, [initialUnivers]);

  const visibleCategories = useMemo(() => {
    const q = categoryQuery.trim().toLowerCase();
    if (!q) return ALL_CATEGORIES;
    return ALL_CATEGORIES.filter(
      (cat) =>
        cat.name.toLowerCase().includes(q) ||
        cat.description.toLowerCase().includes(q)
    );
  }, [categoryQuery]);

  const selectedCategory = useMemo(
    () => ALL_CATEGORIES.find((c) => c.slug === selectedSlug) || null,
    [selectedSlug]
  );

  const categoryProducts = useMemo(() => {
    if (!selectedSlug) return [];
    return PRODUCTS.filter((p) => p.categorySlug === selectedSlug);
  }, [selectedSlug]);

  const handleSelectUniverse = (slug: string) => {
    router.push(`/categories/${slug}`);
  };

  return (
    <>
      {/* En-tête sombre pleine largeur */}
      <section className="bg-[#0B1528] py-10 text-white sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Toutes nos catégories
          </h1>
          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Découvrez notre sélection d&apos;électroménager et trouvez facilement les appareils
            adaptés à votre maison.
          </p>
        </div>
      </section>

      {/* Barre de recherche de catégorie + Accès direct */}
      <section className="border-b border-slate-200/70 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          {/* Input recherche locale */}
          <div className="relative w-full lg:max-w-xs">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={categoryQuery}
              onChange={(e) => setCategoryQuery(e.target.value)}
              placeholder="Rechercher une catégorie..."
              aria-label="Rechercher une catégorie"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-9 text-sm text-slate-800 placeholder:text-slate-400 transition-colors focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/15"
            />
            {categoryQuery && (
              <button
                type="button"
                onClick={() => setCategoryQuery("")}
                aria-label="Effacer le filtre de catégorie"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Accès Direct */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              ACCÈS DIRECT :
            </span>
            {QUICK_ACCESS_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = selectedSlug === item.slug;
              return (
                <button
                  key={item.slug}
                  type="button"
                  onClick={() => handleSelectUniverse(item.slug)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                    isActive
                      ? "border-emerald-600 bg-emerald-50 text-emerald-700"
                      : "border-slate-200 bg-slate-50/70 text-slate-700 hover:border-emerald-500/50 hover:bg-white hover:text-emerald-700"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 text-slate-500" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Grille Explorez par univers (12 catégories) */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-600">
            CATALOGUE GÉNÉRAL
          </span>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[#0B1528] sm:text-3xl">
            Explorez par univers
          </h2>
        </div>

        {visibleCategories.length > 0 ? (
          <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visibleCategories.map((category) => {
              const isSelected = selectedSlug === category.slug;
              const showBadgeIcon =
                category.slug === "lave-vaisselle" || category.slug === "congelateurs";
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => handleSelectUniverse(category.slug)}
                  className={`group flex flex-col overflow-hidden rounded-2xl border bg-white text-left transition-all duration-200 hover:-translate-y-1 hover:shadow-lg cursor-pointer ${
                    isSelected
                      ? "border-emerald-600 ring-2 ring-emerald-500/20 shadow-md"
                      : "border-slate-200/90 hover:border-emerald-500/40"
                  }`}
                >
                  {/* Image */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
                    <img
                      src={category.image}
                      alt={category.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    {showBadgeIcon && (
                      <span
                        aria-hidden="true"
                        className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-lg bg-white/90 text-slate-700 shadow-xs backdrop-blur-xs"
                      >
                        <LayoutGrid className="h-4 w-4" />
                      </span>
                    )}
                  </div>

                  {/* Contenu épuré fidèle à la capture */}
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <h3 className="text-lg font-bold text-[#0B1528] transition-colors group-hover:text-emerald-700">
                        {category.name}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
                        {category.description}
                      </p>
                    </div>

                    <div className="mt-5">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600">
                        <span>
                          {isSelected ? "Univers sélectionné" : "Découvrir"}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-10 text-center">
            <p className="text-base font-bold text-slate-800">
              Aucune catégorie trouvée pour « {categoryQuery} »
            </p>
            <button
              type="button"
              onClick={() => setCategoryQuery("")}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Afficher les 12 catégories
            </button>
          </div>
        )}

        {/* Section dynamique des appareils de l'univers sélectionné */}
        {selectedCategory && (
          <div
            id="univers-produits"
            className="mt-12 rounded-3xl border border-emerald-200 bg-emerald-50/35 p-6 sm:p-8"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-600">
                  SÉLECTION DE L&apos;UNIVERS
                </span>
                <h3 className="mt-0.5 text-xl font-extrabold text-[#0B1528]">
                  {selectedCategory.name} ({categoryProducts.length} appareil
                  {categoryProducts.length > 1 ? "s" : ""})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSlug(null)}
                className="inline-flex items-center gap-1.5 self-start rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer sm:self-auto"
              >
                <X className="h-3.5 w-3.5" />
                Fermer la sélection
              </button>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {categoryProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        )}

        {/* Bandeau bas "Achetez aussi en facilité" avec bordure gauche verte */}
        <div className="mt-12 overflow-hidden rounded-2xl border border-slate-200/80 border-l-4 border-l-emerald-600 bg-[#F8FAFC] p-6 sm:p-7">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100">
              <CreditCard className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-600">
                TRANSPARENCE &amp; FLEXIBILITÉ
              </span>
              <h3 className="mt-0.5 text-lg font-extrabold text-[#0B1528]">
                Achetez aussi en facilité
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Choisissez votre appareil, payez un acompte initial et réglez le reste en
                plusieurs versements.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

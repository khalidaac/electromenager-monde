"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  Banknote,
  CalendarCheck,
  ChevronDown,
  ChevronUp,
  CreditCard,
  Flame,
  Refrigerator,
  ShieldCheck,
  Snowflake,
  Tv,
  Waves,
} from "lucide-react";
import { formatSpacedDA } from "@/data/productDetails";
import {
  PROMO_CATEGORIES,
  PROMO_ITEMS,
  type PromoCategoryKey,
} from "@/data/promotions";

function PromoCatIcon({ catKey }: { catKey: PromoCategoryKey }) {
  switch (catKey) {
    case "froid":
      return <Refrigerator className="h-5 w-5" />;
    case "lavage":
      return <Waves className="h-5 w-5" />;
    case "cuisson":
      return <Flame className="h-5 w-5" />;
    case "climatisation":
      return <Snowflake className="h-5 w-5" />;
    case "tv":
      return <Tv className="h-5 w-5" />;
  }
}

export function PromotionsPageClient() {
  const [selectedCategory, setSelectedCategory] = useState<PromoCategoryKey | null>(
    null
  );
  const [showAllPromos, setShowAllPromos] = useState(false);

  const visibleItems = useMemo(() => {
    const filtered = selectedCategory
      ? PROMO_ITEMS.filter((item) => item.categoryKey === selectedCategory)
      : PROMO_ITEMS;

    if (!selectedCategory && !showAllPromos) {
      return filtered.filter((item) => !item.extra);
    }
    return filtered;
  }, [selectedCategory, showAllPromos]);

  const handleCategoryFilter = (key: PromoCategoryKey) => {
    setSelectedCategory((prev) => (prev === key ? null : key));
    setTimeout(() => {
      document
        .getElementById("grille-promotions")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  };

  return (
    <div className="bg-white">
      {/* 1. Bannière Hero sombre */}
      <section className="bg-[#0B1528] py-12 text-white sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl space-y-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white">
              <Flame className="h-3 w-3" />
              OFFRES SPÉCIALES &amp; VENTES FLASH
            </span>

            <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-[42px]">
              Les meilleures offres du moment
            </h1>

            <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
              Découvrez nos promotions sur une sélection d&apos;appareils électroménagers.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#grille-promotions"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-xs font-bold text-white shadow-lg shadow-emerald-600/20 transition-colors hover:bg-emerald-500 sm:text-sm"
              >
                <span>Découvrir les promotions</span>
                <ArrowDown className="h-4 w-4" />
              </a>

              <span className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-xs font-semibold text-slate-200">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                Garantie jusqu&apos;à 24 mois &amp; livraison 58 Wilayas
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Grille des promotions 4 colonnes */}
      <section
        id="grille-promotions"
        className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8"
      >
        {selectedCategory && (
          <div className="mb-6 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/50 px-4 py-2.5 text-xs">
            <span className="font-semibold text-emerald-800">
              Filtre actif :{" "}
              {PROMO_CATEGORIES.find((c) => c.key === selectedCategory)?.label} (
              {visibleItems.length} offre{visibleItems.length > 1 ? "s" : ""})
            </span>
            <button
              type="button"
              onClick={() => setSelectedCategory(null)}
              className="font-bold text-emerald-700 hover:underline cursor-pointer"
            >
              Tout afficher
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {visibleItems.map((item) => (
              <article
                key={item.id}
                className="group flex h-full flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-500/40 hover:shadow-md"
              >
                <div>
                  {/* Top row : PROMOTION + -XX% */}
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="rounded bg-rose-600 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-white">
                      PROMOTION
                    </span>

                    <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold text-emerald-700">
                      -{item.discountPercent}%
                    </span>
                  </div>

                  {/* Image */}
                  <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#F4F7FA]">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>

                  {/* Marque + En stock */}
                  <div className="mt-3.5 flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      {item.brand}
                    </span>
                    <span className="rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                      {item.stockLabel}
                    </span>
                  </div>

                  {/* Titre */}
                  <h2 className="mt-1.5 line-clamp-2 min-h-[2.5rem] text-sm font-bold leading-snug text-[#0B1528] group-hover:text-emerald-700 transition-colors">
                    {item.name}
                  </h2>
                </div>

                {/* Prix + Bouton */}
                <div className="mt-3 space-y-3">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="text-lg font-extrabold tracking-tight text-emerald-700">
                      {formatSpacedDA(item.promoPriceDA)} DA
                    </span>
                    <span className="text-xs font-medium text-slate-400 line-through">
                      {formatSpacedDA(item.originalPriceDA)} DA
                    </span>
                  </div>

                  <Link
                    href={`/produits/${item.slug}`}
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white transition-colors hover:bg-emerald-700"
                  >
                    <span>Voir le produit</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            ))}
        </div>

        {/* Bouton Voir plus de promotions */}
        {!selectedCategory && (
          <div className="mt-9 flex justify-center">
            <button
              type="button"
              onClick={() => setShowAllPromos((v) => !v)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-bold text-slate-700 shadow-2xs transition-colors hover:border-emerald-500 hover:text-emerald-700 cursor-pointer"
            >
              <span>
                {showAllPromos
                  ? "Afficher moins de promotions"
                  : "Voir plus de promotions"}
              </span>
              {showAllPromos ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </button>
          </div>
        )}
      </section>

      {/* 3. Promotions par catégorie (5 cartes) */}
      <section className="border-t border-slate-200/70 bg-[#F8FAFC] py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-lg font-extrabold text-[#0B1528] sm:text-xl">
            Promotions par catégorie
          </h2>

          <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {PROMO_CATEGORIES.map((cat) => {
              const isActive = selectedCategory === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => handleCategoryFilter(cat.key)}
                  className={`group flex flex-col items-center justify-center rounded-2xl border bg-white py-6 px-4 text-center transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md cursor-pointer ${
                    isActive
                      ? "border-emerald-600 ring-2 ring-emerald-500/20 shadow-sm"
                      : "border-slate-200/80 hover:border-emerald-500/40"
                  }`}
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 transition-colors group-hover:bg-emerald-600 group-hover:text-white">
                    <PromoCatIcon catKey={cat.key} />
                  </span>
                  <span className="mt-3 text-xs font-bold text-[#0B1528]">
                    {cat.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Vos 3 formules d'achat sur les produits éligibles */}
      <section className="bg-[#F8FAFC] pb-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[#0B1528]">
            <ShieldCheck className="h-4.5 w-4.5 text-emerald-600" />
            <h2>Vos 3 formules d&apos;achat sur les produits éligibles</h2>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="flex items-start gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <Banknote className="h-4.5 w-4.5" />
              </span>
              <div>
                <h3 className="text-xs font-extrabold text-[#0B1528]">Achat cash</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  Paiement complet par BaridiMob ou en espèces à la livraison.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <CreditCard className="h-4.5 w-4.5" />
              </span>
              <div>
                <h3 className="text-xs font-extrabold text-[#0B1528]">
                  Achat avec avance
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  Avance par BaridiMob, puis reste à payer à la livraison.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <CalendarCheck className="h-4.5 w-4.5" />
              </span>
              <div>
                <h3 className="text-xs font-extrabold text-[#0B1528]">
                  Facilité sur 3 mois
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  Prix normal sans supplément, versements fixes en agence ou BaridiMob,
                  produit remis après paiement intégral.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

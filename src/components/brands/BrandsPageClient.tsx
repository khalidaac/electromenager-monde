"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  PackageCheck,
  RotateCcw,
  Search,
  ShieldCheck,
  Store,
  X,
} from "lucide-react";
import { ALL_BRANDS, PRODUCTS } from "@/data/catalog";
import { BrandLogoMark } from "./BrandLogoMark";
import { ProductCard } from "@/components/home/ProductCard";

const POPULAR_ORDER = ["samsung", "lg", "bosch", "condor", "whirlpool", "philips"];

export function BrandsPageClient() {
  const [brandQuery, setBrandQuery] = useState("");
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);

  const visibleBrands = useMemo(() => {
    const q = brandQuery.trim().toLowerCase();
    if (!q) return ALL_BRANDS;
    return ALL_BRANDS.filter(
      (b) =>
        b.displayName.toLowerCase().includes(q) ||
        b.wordmark.toLowerCase().includes(q)
    );
  }, [brandQuery]);

  const popularBrands = useMemo(
    () =>
      POPULAR_ORDER.map((slug) => ALL_BRANDS.find((b) => b.slug === slug)).filter(
        (b): b is NonNullable<typeof b> => Boolean(b)
      ),
    []
  );

  const selectedBrand = useMemo(
    () => ALL_BRANDS.find((b) => b.slug === selectedSlug) || null,
    [selectedSlug]
  );

  const brandProducts = useMemo(() => {
    if (!selectedSlug) return [];
    return PRODUCTS.filter((p) => p.brandSlug === selectedSlug);
  }, [selectedSlug]);

  const handleSelectBrand = (slug: string) => {
    setSelectedSlug(slug);
    setTimeout(() => {
      document
        .getElementById("marque-catalogue")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };

  return (
    <div className="bg-[#F8FAFC]">
      {/* En-tête centré avec barre de recherche */}
      <section className="mx-auto max-w-7xl px-4 pt-12 pb-8 text-center sm:px-6 lg:px-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-[#0B1528] sm:text-4xl">
          Explorez nos marques
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-500">
          Retrouvez vos marques préférées et explorez leurs produits certifiés, avec garantie
          constructeur jusqu&apos;à 24 mois pour les marques officiellement disponibles en Algérie.
        </p>

        {/* Recherche de marque */}
        <div className="mx-auto mt-6 max-w-md">
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-600" />
            <input
              type="search"
              value={brandQuery}
              onChange={(e) => setBrandQuery(e.target.value)}
              placeholder="Rechercher une marque (Samsung, Condor, Bosch...)"
              aria-label="Rechercher une marque"
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-9 text-sm text-slate-800 shadow-2xs placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/15"
            />
            {brandQuery && (
              <button
                type="button"
                onClick={() => setBrandQuery("")}
                aria-label="Effacer la recherche de marque"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <div className="mt-2 flex justify-end">
            <span className="text-[11px] font-semibold text-emerald-600">
              {visibleBrands.length} marque{visibleBrands.length > 1 ? "s" : ""} disponible
              {visibleBrands.length > 1 ? "s" : ""}
            </span>
          </div>
        </div>
      </section>

      {/* Section 1 : Toutes nos marques (Grille 5x4 = 20 marques) */}
      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between border-b border-slate-200/80 pb-3">
          <h2 className="border-l-4 border-emerald-600 pl-3 text-base font-extrabold text-[#0B1528] sm:text-lg">
            Toutes nos marques
          </h2>
          <span className="text-xs font-medium text-slate-500">
            {ALL_BRANDS.length} marques référencées
          </span>
        </div>

        {visibleBrands.length > 0 ? (
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {visibleBrands.map((brand) => (
              <Link
                key={brand.id}
                href={`/marques/${brand.slug}`}
                className="group flex flex-col items-center rounded-2xl border border-slate-200/80 bg-white p-3.5 text-center transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-500/40 hover:shadow-md"
              >
                <div className="flex h-20 w-full items-center justify-center rounded-xl bg-[#F8FAFC] px-3 transition-colors group-hover:bg-emerald-50/40">
                  <BrandLogoMark brand={brand} />
                </div>
                <span className="mt-3 text-xs font-semibold text-slate-700 group-hover:text-emerald-700">
                  {brand.displayName}
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <p className="text-sm font-bold text-slate-800">
              Aucune marque trouvée pour « {brandQuery} »
            </p>
            <button
              type="button"
              onClick={() => setBrandQuery("")}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Afficher toutes les marques
            </button>
          </div>
        )}
      </section>

      {/* Section dynamique : Produits de la marque sélectionnée */}
      {selectedBrand && (
        <section
          id="marque-catalogue"
          className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8"
        >
          <div className="rounded-3xl border border-emerald-200 bg-white p-6 shadow-xs sm:p-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-600">
                  CATALOGUE DE LA MARQUE
                </span>
                <h3 className="mt-0.5 text-xl font-extrabold text-[#0B1528]">
                  {selectedBrand.displayName} ({brandProducts.length} appareil
                  {brandProducts.length > 1 ? "s" : ""} disponible
                  {brandProducts.length > 1 ? "s" : ""})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSlug(null)}
                className="inline-flex items-center gap-1.5 self-start rounded-xl border border-slate-300 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer sm:self-auto"
              >
                <X className="h-3.5 w-3.5" />
                Fermer
              </button>
            </div>

            {brandProducts.length > 0 ? (
              <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {brandProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="mt-6 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-8 text-center">
                <p className="text-sm font-semibold text-slate-700">
                  Le catalogue complet {selectedBrand.displayName} est disponible sur
                  commande directe.
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Contactez nos conseillers ou explorez nos autres marques en stock immédiat.
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Section 2 : Nos marques populaires (Grille 3x2 = 6 cartes) */}
      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between border-b border-slate-200/80 pb-3">
          <h2 className="border-l-4 border-emerald-600 pl-3 text-base font-extrabold text-[#0B1528] sm:text-lg">
            Nos marques populaires
          </h2>
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">
            TOP PARTENAIRES OFFICIELS
          </span>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {popularBrands.map((brand) => (
            <Link
              key={brand.id}
              href={`/marques/${brand.slug}`}
              className="group flex items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-500/40 hover:shadow-md"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded-xl bg-[#F8FAFC] px-2">
                  <BrandLogoMark brand={brand} compact />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm font-bold text-[#0B1528] group-hover:text-emerald-700">
                      {brand.popularTitle || brand.displayName}
                    </span>
                    {brand.officialBadge && (
                      <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-emerald-700">
                        OFFICIEL
                      </span>
                    )}
                  </div>
                  <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                    Voir le catalogue
                    <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </div>

              <Store className="h-4.5 w-4.5 shrink-0 text-slate-300 transition-colors group-hover:text-emerald-500" />
            </Link>
          ))}
        </div>
      </section>

      {/* Section 3 : 3 cartes de réassurance */}
      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <div className="flex items-start gap-4 rounded-2xl border border-slate-200/80 bg-white p-6">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Award className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#0B1528]">
                Marques 100% Officielles
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                Tous nos équipements proviennent directement des filiales officielles et
                importateurs certifiés en Algérie.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4 rounded-2xl border border-slate-200/80 bg-white p-6">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#0B1528]">
                Garantie &amp; SAV Constructeur
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                Garantie 24 mois pour les marques disposant d&apos;un SAV officiel en Algérie
                (12 mois pour les autres marques), valable dans les 58 Wilayas.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4 rounded-2xl border border-slate-200/80 bg-white p-6">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <PackageCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#0B1528]">
                Disponibilité Immédiate
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                Stock réel en entrepôt et retrait direct possible en magasin ou en
                livraison express à domicile.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4 : Bannière sombre facilité de paiement */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0B1528] via-[#0E1E34] to-[#0B3538] px-7 py-9 text-white shadow-xl sm:px-10 sm:py-11">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-emerald-500/15 blur-3xl"
          />
          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <span className="inline-flex items-center rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                FACILITÉ ALGÉRIE (+25%)
              </span>
              <h2 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
                Votre marque préférée, aussi disponible en facilité
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                Profitez de nos facilités de paiement transparentes (+25%) avec acompte
                initial sans démarche bancaire complexe. Répartissez votre budget ménager en
                tranches claires et sans surprise.
              </p>
            </div>

            <Link
              href="/#paiement"
              className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-600/20 transition-all hover:bg-emerald-500 lg:self-auto"
            >
              <span>En savoir plus sur la facilité</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

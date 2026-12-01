"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CreditCard,
  MessageCircle,
  PackageCheck,
  Phone,
  RotateCcw,
  Search,
  ShieldCheck,
  Smartphone,
  X,
} from "lucide-react";
import { PHONE_BRANDS, PHONE_PRODUCTS, type PhoneBrandCard } from "@/data/phoneBrands";
import { ProductCard } from "@/components/home/ProductCard";

function PhoneBrandBadge({ type }: { type: PhoneBrandCard["logoType"] }) {
  switch (type) {
    case "apple":
      return (
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-[#0B1528]">
          <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
            <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
          </svg>
        </div>
      );
    case "samsung":
      return (
        <div className="flex h-10 px-2.5 items-center justify-center rounded-xl bg-blue-50 text-blue-700 font-extrabold text-[11px] tracking-wider">
          SAMSUNG
        </div>
      );
    case "xiaomi":
      return (
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500 text-white font-extrabold text-xs">
          mi
        </div>
      );
    case "redmi":
      return (
        <div className="flex h-10 px-2.5 items-center justify-center rounded-xl bg-rose-50 text-rose-600 font-extrabold text-xs">
          Redmi
        </div>
      );
    case "oppo":
      return (
        <div className="flex h-10 px-2.5 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 font-extrabold text-xs tracking-wide">
          OPPO
        </div>
      );
    case "realme":
      return (
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400 text-[#0B1528] font-extrabold text-sm">
          r
        </div>
      );
    case "honor":
      return (
        <div className="flex h-10 px-2.5 items-center justify-center rounded-xl bg-slate-100 text-[#0B1528] font-extrabold text-[11px] tracking-widest">
          HONOR
        </div>
      );
    case "huawei":
      return (
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
          <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
            <path d="M12 2c-.7 2.2-1.1 4.1-.4 5.9.5 1.3 1.4 2.3 2.4 3.2-.2-2-.9-3.9-2-9.1zm-5.6 2.1c.6 2.3 1.5 4.2 3 5.5 1 .9 2.2 1.5 3.6 1.8-1-1.9-2.8-4.5-6.6-7.3zm11.2 0c-3.8 2.8-5.6 5.4-6.6 7.3 1.4-.3 2.6-.9 3.6-1.8 1.5-1.3 2.4-3.2 3-5.5zM3 9.7c1.6 1.9 3.3 3.1 5.3 3.7 1.3.4 2.7.4 4.1.2-1.6-1.4-4.6-2.9-9.4-3.9zm18 0c-4.8 1-7.8 2.5-9.4 3.9 1.4.2 2.8.2 4.1-.2 2-.6 3.7-1.8 5.3-3.7zM5.6 16.2c2.1.6 4.1.5 5.9-.2 1.1-.4 2.1-1.1 2.9-2-1.9.1-4.9.8-8.8 2.2zm12.8 0c-3.9-1.4-6.9-2.1-8.8-2.2.8.9 1.8 1.6 2.9 2 1.8.7 3.8.8 5.9.2z" />
          </svg>
        </div>
      );
  }
}

export function PhonesCategoryClient() {
  const [query, setQuery] = useState("");
  const [selectedBrandSlug, setSelectedBrandSlug] = useState<string | null>(null);

  const visibleBrands = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PHONE_BRANDS;
    return PHONE_BRANDS.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.tagline.toLowerCase().includes(q) ||
        b.flagshipModels.toLowerCase().includes(q)
    );
  }, [query]);

  const selectedBrand = useMemo(
    () => PHONE_BRANDS.find((b) => b.slug === selectedBrandSlug) || null,
    [selectedBrandSlug]
  );

  const selectedProducts = useMemo(() => {
    if (!selectedBrandSlug) return [];
    return PHONE_PRODUCTS.filter((p) => p.brandSlug === selectedBrandSlug);
  }, [selectedBrandSlug]);

  const handleSelectBrand = (slug: string) => {
    setSelectedBrandSlug(slug);
    setTimeout(() => {
      document
        .getElementById("telephones-selection")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };

  return (
    <div className="bg-[#F8FAFC]">
      {/* 1. En-tête centré + barre de recherche */}
      <section className="mx-auto max-w-7xl px-4 pt-12 pb-8 text-center sm:px-6 lg:px-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-[#0B1528] sm:text-4xl">
          Explorez nos marques
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-500">
          Retrouvez vos marques préférées et explorez leurs smartphones certifiés, avec garantie
          24 mois pour les marques officiellement distribuées en Algérie (12 mois pour les autres
          marques).
        </p>

        <div className="mx-auto mt-6 max-w-md">
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-600" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher une marque (Apple, Samsung, Xiaomi...)"
              aria-label="Rechercher une marque de téléphone"
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-9 text-sm text-slate-800 shadow-2xs placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/15"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Effacer la recherche"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 2. Grille 4x2 des 8 marques Smartphones */}
      <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8">
        {visibleBrands.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {visibleBrands.map((brand) => {
              const isSelected = selectedBrandSlug === brand.slug;
              return (
                <article
                  key={brand.id}
                  className={`flex flex-col justify-between rounded-2xl border bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${isSelected
                    ? "border-emerald-600 ring-2 ring-emerald-500/20 shadow-sm"
                    : "border-slate-200/90 hover:border-emerald-500/40"
                    }`}
                >
                  <div>
                    {/* Top row: logo + optionnel point vert */}
                    <div className="flex items-start justify-between gap-2">
                      <PhoneBrandBadge type={brand.logoType} />
                      {brand.hasStatusDot && (
                        <span
                          aria-hidden="true"
                          className="inline-flex h-5 w-7 items-center justify-center rounded-md bg-emerald-50 border border-emerald-200"
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                        </span>
                      )}
                    </div>

                    <h2 className="mt-4 text-lg font-extrabold text-[#0B1528]">
                      {brand.name}
                    </h2>
                    <p className="mt-0.5 text-[11px] font-semibold text-emerald-600">
                      {brand.tagline}
                    </p>
                    <p className="mt-2.5 line-clamp-3 text-xs leading-relaxed text-slate-500">
                      {brand.description}
                    </p>
                  </div>

                  <div className="mt-4 space-y-3">
                    <div className="rounded-xl border border-slate-100 bg-[#F8FAFC] px-3 py-2.5">
                      <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-400">
                        MODÈLES PHARES :
                      </span>
                      <p className="mt-0.5 text-[11px] font-semibold leading-snug text-[#0B1528]">
                        {brand.flagshipModels}
                      </p>
                    </div>

                    <Link
                      href={`/categories/telephones/${brand.slug}`}
                      className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white transition-colors hover:bg-emerald-700"
                    >
                      <span>Voir les téléphones</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>

                    <p className="text-center text-[10px] font-medium text-slate-400">
                      {brand.footerLabel}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <p className="text-sm font-bold text-slate-800">
              Aucune marque de smartphone trouvée pour « {query} »
            </p>
            <button
              type="button"
              onClick={() => setQuery("")}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Afficher toutes les marques
            </button>
          </div>
        )}
      </section>

      {/* Sélection dynamique de téléphones quand une marque est cliquée */}
      {selectedBrand && (
        <section
          id="telephones-selection"
          className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8"
        >
          <div className="rounded-3xl border border-emerald-200 bg-white p-6 shadow-xs sm:p-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-600">
                  SMARTPHONES CERTIFIÉS EN STOCK
                </span>
                <h2 className="mt-0.5 text-xl font-extrabold text-[#0B1528]">
                  Smartphones {selectedBrand.name} ({selectedProducts.length} modèle
                  {selectedProducts.length > 1 ? "s" : ""})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBrandSlug(null)}
                className="inline-flex items-center gap-1.5 self-start rounded-xl border border-slate-300 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer sm:self-auto"
              >
                <X className="h-3.5 w-3.5" />
                Fermer
              </button>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {selectedProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 3. Pourquoi acheter votre smartphone chez Électroménager Monde ? */}
      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        <h2 className="mx-auto max-w-lg text-center text-2xl font-extrabold tracking-tight text-[#0B1528] sm:text-3xl">
          Pourquoi acheter votre smartphone chez Électroménager Monde ?
        </h2>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <PackageCheck className="h-5 w-5" />
            </div>
            <span className="mt-4 block text-[10px] font-extrabold uppercase tracking-widest text-emerald-600">
              ENGAGEMENT N°1
            </span>
            <h3 className="mt-1 text-base font-extrabold text-[#0B1528]">
              100% Neufs Scellés
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              Boîtes d&apos;origine scellées d&apos;usine avec sceau de sécurité. Déballage et
              vérification physique autorisés devant le livreur avant tout paiement.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <CreditCard className="h-5 w-5" />
            </div>
            <span className="mt-4 block text-[10px] font-extrabold uppercase tracking-widest text-emerald-600">
              ENGAGEMENT N°2
            </span>
            <h3 className="mt-1 text-base font-extrabold text-[#0B1528]">
              3 Formules Souples
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              Paiement comptant en espèces à la livraison, acompte sécurisé, ou facilité de
              paiement sur 3 mois sans intérêt (0 DA de majoration).
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <span className="mt-4 block text-[10px] font-extrabold uppercase tracking-widest text-emerald-600">
              ENGAGEMENT N°3
            </span>
            <h3 className="mt-1 text-base font-extrabold text-[#0B1528]">
              Garantie Officielle
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              Garantie jusqu&apos;à 24 mois pour les marques officiellement disponibles en Algérie
              (12 mois pour les modèles d&apos;importation comme Apple / Huawei).
            </p>
          </div>
        </div>
      </section>

      {/* 4. Bannière sombre aide au choix smartphone */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 rounded-2xl bg-[#0B1528] p-7 text-white shadow-xl sm:p-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl space-y-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] font-semibold text-slate-200">
              <Smartphone className="h-3 w-3 text-emerald-400" />
              Conseiller spécialisé en mobilité mobile
            </span>
            <h2 className="text-xl font-extrabold tracking-tight sm:text-2xl">
              Besoin d&apos;aide pour choisir votre smartphone ?
            </h2>
            <p className="text-xs leading-relaxed text-slate-300 sm:text-sm">
              Nos techniciens vous accompagnent sur le choix du modèle, la compatibilité
              4G/5G, l&apos;espace de stockage et les options de livraison rapide dans votre
              wilaya.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href="tel:+213793722648"
              className="inline-flex items-center gap-2.5 rounded-xl border border-emerald-500/40 bg-emerald-700/80 px-4 py-2.5 text-left transition-colors hover:bg-emerald-700"
            >
              <Phone className="h-4 w-4 text-emerald-300" />
              <div className="leading-tight">
                <span className="block text-[10px] text-emerald-200">
                  Infoline Technique
                </span>
                <span className="block text-sm font-extrabold text-white">
                  0793 72 26 48
                </span>
              </div>
            </a>

            <a
              href="https://wa.me/213793722648"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-left text-[#0B1528] transition-colors hover:bg-emerald-400"
            >
              <MessageCircle className="h-4 w-4 text-[#0B1528]" />
              <div className="leading-tight">
                <span className="block text-[10px] font-semibold text-emerald-950">
                  Conseiller WhatsApp
                </span>
                <span className="block text-sm font-extrabold">
                  Discuter en direct
                </span>
              </div>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  LayoutGrid,
  Search,
  ShoppingCart,
  Tag,
  X,
} from "lucide-react";
import { formatPriceDA } from "@/data/catalog";
import { searchCatalog } from "@/data/search";
import { useStore } from "@/context/StoreContext";

const QUICK_SEARCH_CHIPS = [
  { label: "Climatiseurs", href: "/categories/climatiseurs" },
  { label: "Réfrigérateurs", href: "/categories/refrigerateurs" },
  { label: "Téléviseurs", href: "/categories/televiseurs" },
  { label: "Machines à laver", href: "/categories/machines-a-laver" },
  { label: "Samsung", href: "/marques/samsung" },
  { label: "LG", href: "/marques/lg" },
  { label: "Condor", href: "/marques/condor" },
  { label: "Téléphones Apple", href: "/categories/telephones/apple" },
];

export function SearchResultsClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQuery = searchParams?.get("q") ?? "";
  const [localQuery, setLocalQuery] = useState(initialQuery);
  const { addToCart, setSearchQuery } = useStore();

  useEffect(() => {
    setLocalQuery(initialQuery);
    setSearchQuery(initialQuery);
  }, [initialQuery, setSearchQuery]);

  const results = useMemo(() => searchCatalog(localQuery), [localQuery]);

  const totalCount =
    results.categories.length + results.brands.length + results.products.length;

  const handleRefineSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = localQuery.trim();
    if (!cleaned) return;
    router.push(`/recherche?q=${encodeURIComponent(cleaned)}`);
  };

  return (
    <div className="bg-[#F8FAFC] min-h-[75vh] py-8">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-8">
        {/* En-tête + champ de recherche */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-600">
                RECHERCHE CATALOGUE
              </span>
              <h1 className="mt-0.5 text-2xl font-black tracking-tight text-[#0B1528]">
                {localQuery.trim()
                  ? `Résultats pour « ${localQuery.trim()} »`
                  : "Rechercher dans notre catalogue"}
              </h1>
            </div>
            {localQuery.trim() && (
              <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-bold text-slate-600">
                {totalCount} résultat{totalCount > 1 ? "s" : ""}
              </span>
            )}
          </div>

          <form
            onSubmit={handleRefineSubmit}
            className="flex items-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50 focus-within:border-emerald-600 focus-within:bg-white"
          >
            <Search className="ml-3.5 h-4 w-4 shrink-0 text-slate-400" />
            <input
              type="search"
              value={localQuery}
              onChange={(e) => setLocalQuery(e.target.value)}
              placeholder="Tapez un produit, une catégorie (ex : climatiseurs) ou une marque (ex : Samsung)..."
              aria-label="Rechercher dans le catalogue"
              className="w-full bg-transparent px-3 py-3 text-sm text-[#0B1528] placeholder:text-slate-400 focus:outline-none"
            />
            {localQuery && (
              <button
                type="button"
                onClick={() => setLocalQuery("")}
                aria-label="Effacer la recherche"
                className="mr-1 rounded-full p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-600 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
            <button
              type="submit"
              className="m-1.5 rounded-lg bg-emerald-600 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer shrink-0"
            >
              Chercher
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-[11px] font-semibold text-slate-400">Accès rapides :</span>
            {QUICK_SEARCH_CHIPS.map((chip) => (
              <Link
                key={chip.label}
                href={chip.href}
                className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-semibold text-slate-600 hover:border-emerald-500 hover:text-emerald-700"
              >
                {chip.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Aucun résultat */}
        {localQuery.trim() && totalCount === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-2xs space-y-3">
            <h2 className="text-lg font-extrabold text-[#0B1528]">
              Aucun résultat trouvé pour « {localQuery.trim()} »
            </h2>
            <p className="mx-auto max-w-md text-xs text-slate-500 sm:text-sm">
              Vérifiez l&apos;orthographe ou explorez directement nos catégories et marques
              officielles.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                href="/categories"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
              >
                <span>Toutes les catégories</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/marques"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-bold text-[#0B1528] hover:bg-slate-50"
              >
                <span>Toutes les marques</span>
              </Link>
            </div>
          </div>
        )}

        {/* Catégories trouvées */}
        {results.categories.length > 0 && (
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <LayoutGrid className="h-4 w-4 text-emerald-600" />
              <h2 className="text-base font-extrabold text-[#0B1528]">
                Catégories ({results.categories.length})
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {results.categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/categories/${cat.slug}`}
                  className="group flex items-center gap-3.5 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs transition-all hover:border-emerald-500 hover:shadow-md"
                >
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="h-16 w-20 shrink-0 rounded-xl bg-slate-100 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-extrabold text-[#0B1528] group-hover:text-emerald-700">
                      {cat.name}
                    </h3>
                    <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                      {cat.description}
                    </p>
                    <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600">
                      Ouvrir la catégorie <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Marques trouvées */}
        {results.brands.length > 0 && (
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <Tag className="h-4 w-4 text-emerald-600" />
              <h2 className="text-base font-extrabold text-[#0B1528]">
                Marques ({results.brands.length})
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              {results.brands.map((brand) => (
                <Link
                  key={brand.id}
                  href={brand.href}
                  className="group flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs transition-all hover:border-emerald-500 hover:shadow-md"
                >
                  <div className="min-w-0">
                    <h3 className="text-sm font-extrabold text-[#0B1528] group-hover:text-emerald-700">
                      {brand.name}
                    </h3>
                    <p className="mt-0.5 truncate text-[11px] text-slate-500">
                      {brand.subtitle}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-emerald-600 transition-transform group-hover:translate-x-0.5" />
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Produits trouvés */}
        {results.products.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-base font-extrabold text-[#0B1528]">
              Appareils ({results.products.length})
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {results.products.slice(0, 24).map((product) => (
                <article
                  key={product.slug}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs transition-all hover:border-emerald-500/50 hover:shadow-md"
                >
                  <div>
                    <Link
                      href={`/produits/${product.slug}`}
                      className="block aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#F4F7FA]"
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    </Link>
                    <div className="mt-3 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider">
                      <span className="text-emerald-700">{product.brand}</span>
                      <span className="text-slate-400">{product.categoryName}</span>
                    </div>
                    <Link
                      href={`/produits/${product.slug}`}
                      className="mt-1 block line-clamp-2 text-sm font-extrabold text-[#0B1528] hover:text-emerald-700"
                    >
                      {product.name}
                    </Link>
                  </div>

                  <div className="mt-3 space-y-2.5">
                    <span className="block text-base font-black text-[#0B1528]">
                      {formatPriceDA(product.priceDA)}
                    </span>
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/produits/${product.slug}`}
                        className="flex flex-1 items-center justify-center rounded-xl bg-emerald-600 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                      >
                        Voir le produit
                      </Link>
                      <button
                        type="button"
                        onClick={() => addToCart(product)}
                        aria-label={`Ajouter ${product.name} au panier`}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:border-emerald-500 hover:text-emerald-700 cursor-pointer"
                      >
                        <ShoppingCart className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

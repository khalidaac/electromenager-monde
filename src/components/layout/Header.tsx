"use client";

import React, { useMemo, useRef, useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowRight,
  LayoutGrid,
  Menu,
  Search,
  ShoppingCart,
  X,
  ChevronDown,
  Tag,
  ShieldCheck,
  Phone,
  Plus,
} from "lucide-react";
import { Logo } from "./Logo";
import { useStore } from "@/context/StoreContext";
import { ALL_CATEGORIES, formatPriceDA } from "@/data/catalog";
import { resolveDirectSearchRoute, searchCatalog } from "@/data/search";

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const isCategoriesPage = pathname?.startsWith("/categories") ?? false;
  const isBrandsPage = pathname?.startsWith("/marques") ?? false;
  const isPromotionsPage = pathname?.startsWith("/promotions") ?? false;
  const isHomePage = pathname === "/";

  const {
    cartCount,
    cartTotalDA,
    searchQuery,
    setSearchQuery,
    setActiveCategoryFilter,
    setActiveBrandFilter,
    addToCart,
  } = useStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setSearchFocused(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const searchResults = useMemo(() => searchCatalog(searchQuery), [searchQuery]);

  const totalSearchHits =
    searchResults.categories.length +
    searchResults.brands.length +
    searchResults.products.length;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) return;
    const targetRoute = resolveDirectSearchRoute(trimmed);
    setSearchFocused(false);
    setMobileMenuOpen(false);
    router.push(targetRoute);
  };

  const handleCategoryClick = (slug: string) => {
    setActiveBrandFilter(null);
    setActiveCategoryFilter(slug);
    setMobileMenuOpen(false);
    router.push(`/categories/${slug}`);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white shadow-xs">
      {/* Barre supérieure */}
      <div className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2 sm:px-6 lg:px-8">
          <Logo variant="light" showTagline />

          {/* Barre de recherche centrale */}
          <div ref={searchContainerRef} className="relative hidden flex-1 max-w-lg md:block">
            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50/70 transition-all focus-within:border-emerald-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-emerald-500/15"
            >
              <Search className="ml-3 h-4 w-4 shrink-0 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchFocused(true);
                }}
                onFocus={() => setSearchFocused(true)}
                placeholder="Rechercher un téléviseur, réfrigérateur, climatiseur, lave-linge..."
                aria-label="Rechercher un produit"
                className="w-full bg-transparent px-2.5 py-2 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Effacer la recherche"
                  className="mr-1 rounded-full p-1 text-slate-400 hover:bg-slate-200/60 hover:text-slate-600"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                type="submit"
                className="m-1 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 cursor-pointer shrink-0"
              >
                Chercher
              </button>
            </form>

            {/* Résultats instantanés : Catégories, Marques & Produits */}
            {searchFocused && searchQuery.trim().length > 0 && (
              <div className="absolute left-0 right-0 top-full z-50 mt-2 max-h-[75vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl">
                {totalSearchHits > 0 ? (
                  <div className="divide-y divide-slate-100">
                    <div className="flex items-center justify-between bg-slate-50 px-4 py-2 text-xs font-medium text-slate-500">
                      <span>
                        {totalSearchHits} résultat{totalSearchHits > 1 ? "s" : ""} trouvé
                        {totalSearchHits > 1 ? "s" : ""}
                      </span>
                      <Link
                        href={`/recherche?q=${encodeURIComponent(searchQuery.trim())}`}
                        onClick={() => setSearchFocused(false)}
                        className="inline-flex items-center gap-1 font-bold text-emerald-600 hover:underline"
                      >
                        <span>Voir tous les résultats</span>
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>

                    {/* Catégories correspondantes */}
                    {searchResults.categories.length > 0 && (
                      <div className="px-4 py-3 space-y-2">
                        <span className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                          <LayoutGrid className="h-3 w-3 text-emerald-600" />
                          Catégories
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {searchResults.categories.slice(0, 6).map((cat) => (
                            <Link
                              key={cat.slug}
                              href={`/categories/${cat.slug}`}
                              onClick={() => setSearchFocused(false)}
                              className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100 transition-colors"
                            >
                              <span>{cat.name}</span>
                              <ArrowRight className="h-3 w-3" />
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Marques correspondantes */}
                    {searchResults.brands.length > 0 && (
                      <div className="px-4 py-3 space-y-2">
                        <span className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                          <Tag className="h-3 w-3 text-emerald-600" />
                          Marques
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {searchResults.brands.slice(0, 6).map((brand) => (
                            <Link
                              key={brand.id}
                              href={brand.href}
                              onClick={() => setSearchFocused(false)}
                              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-[#0B1528] hover:border-emerald-500 hover:bg-emerald-50/60 hover:text-emerald-700 transition-colors"
                            >
                              <span>{brand.name}</span>
                              <ArrowRight className="h-3 w-3 text-emerald-600" />
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Produits correspondants */}
                    {searchResults.products.slice(0, 5).map((product) => (
                      <div
                        key={product.slug}
                        className="flex items-center justify-between gap-3 px-4 py-2.5 transition-colors hover:bg-slate-50"
                      >
                        <Link
                          href={`/produits/${product.slug}`}
                          onClick={() => setSearchFocused(false)}
                          className="flex items-center gap-3 min-w-0 flex-1"
                        >
                          <img
                            src={product.image}
                            alt={product.name}
                            className="h-11 w-14 rounded-lg object-cover bg-slate-100 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-600">
                              {product.brand} • {product.categoryName}
                            </p>
                            <p className="truncate text-sm font-semibold text-slate-800 hover:text-emerald-700">
                              {product.name}
                            </p>
                          </div>
                        </Link>
                        <div className="flex items-center gap-2.5 shrink-0">
                          <span className="text-sm font-bold text-[#0B1528]">
                            {formatPriceDA(product.priceDA)}
                          </span>
                          <button
                            type="button"
                            onClick={() => addToCart(product)}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            Panier
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="px-4 py-6 text-center text-sm text-slate-500 space-y-2">
                    <p>Aucun résultat trouvé pour « {searchQuery} ».</p>
                    <Link
                      href={`/recherche?q=${encodeURIComponent(searchQuery.trim())}`}
                      onClick={() => setSearchFocused(false)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 hover:underline"
                    >
                      <span>Ouvrir la page de recherche</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Actions Droite : Panier */}
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/panier"
              aria-label="Ouvrir mon panier"
              className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-[#0B1528] transition-all hover:border-emerald-500/50 hover:bg-emerald-50/40"
            >
              <div className="relative flex items-center justify-center text-emerald-600">
                <ShoppingCart className="h-4.5 w-4.5" />
                {cartCount > 0 && (
                  <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-emerald-600 px-1 text-[10px] font-bold text-white">
                    {cartCount}
                  </span>
                )}
              </div>
              <div className="hidden text-left sm:block leading-tight">
                <span className="block text-[11px] font-medium text-slate-500">
                  Panier
                </span>
                <span className="block text-xs font-bold text-[#0B1528]">
                  {cartCount > 0 ? formatPriceDA(cartTotalDA) : "0 DA"}
                </span>
              </div>
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Menu de navigation"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 md:hidden cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Recherche Mobile */}
        <div className="border-t border-slate-100 px-4 py-2.5 md:hidden">
          <form
            onSubmit={handleSearchSubmit}
            className="flex items-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
          >
            <Search className="ml-3 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher un produit, une marque..."
              aria-label="Rechercher un produit"
              className="w-full bg-transparent px-2.5 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Effacer la recherche"
                className="mr-1 rounded-full p-1 text-slate-400 hover:bg-slate-200/60 hover:text-slate-600 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="submit"
              className="m-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer shrink-0"
            >
              OK
            </button>
          </form>
        </div>
      </div>

      {/* Barre de navigation secondaire sombre */}
      <nav className="hidden bg-[#0B1528] text-white md:block" aria-label="Navigation principale">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-1.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6 lg:gap-10">
            <Link
              href="/"
              onClick={() => {
                setActiveCategoryFilter(null);
                setActiveBrandFilter(null);
                setSearchQuery("");
              }}
              className={`inline-flex items-center rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${isHomePage
                ? "bg-emerald-600 text-white shadow-xs hover:bg-emerald-500"
                : "text-slate-200 hover:text-emerald-400"
                }`}
            >
              Accueil
            </Link>

            <Link
              href="/marques"
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${isBrandsPage
                ? "bg-emerald-600 text-white shadow-xs hover:bg-emerald-500"
                : "text-slate-200 hover:text-emerald-400"
                }`}
            >
              Marques
            </Link>

            {/* Menu Catégories */}
            <div className="relative group">
              <Link
                href="/categories"
                className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${isCategoriesPage
                  ? "bg-emerald-600 text-white shadow-xs hover:bg-emerald-500"
                  : "text-slate-200 hover:text-emerald-400"
                  }`}
              >
                Catégories
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform group-hover:rotate-180 ${isCategoriesPage ? "text-white" : "text-slate-400"
                    }`}
                />
              </Link>
              <div className="invisible absolute left-0 top-full z-50 w-72 pt-2 opacity-0 transition-all duration-150 group-hover:visible group-hover:opacity-100">
                <div className="max-h-96 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-2 text-slate-800 shadow-xl">
                  <Link
                    href="/categories"
                    className="mb-1 flex items-center justify-between rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
                  >
                    <span>Toutes nos catégories (12)</span>
                    <span>→</span>
                  </Link>
                  {ALL_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleCategoryClick(cat.slug)}
                      className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold text-slate-700 transition-colors hover:bg-emerald-50 hover:text-emerald-700 cursor-pointer"
                    >
                      <span>{cat.name}</span>
                      <span className="text-[11px] font-medium text-slate-400">
                        {cat.productCount}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <Link
              href="/promotions"
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${isPromotionsPage
                ? "bg-emerald-600 text-white shadow-xs hover:bg-emerald-500"
                : "text-slate-200 hover:text-emerald-400"
                }`}
            >
              <Tag className={`h-3.5 w-3.5 ${isPromotionsPage ? "text-white" : "text-rose-400"}`} />
              Promotions
            </Link>
          </div>

          <div className="flex items-center gap-5">
            <Link
              href="/#engagements"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 transition-colors hover:text-emerald-400"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              Garantie Officielle
            </Link>
            <a
              href="#contact"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-200 transition-colors hover:text-emerald-400"
            >
              <Phone className="h-3.5 w-3.5 text-emerald-400" />
              Assistance
            </a>
          </div>
        </div>
      </nav>

      {/* Menu Mobile */}
      {mobileMenuOpen && (
        <div className="border-t border-slate-800 bg-[#0B1528] px-4 py-4 text-white md:hidden">
          <div className="flex flex-col gap-2">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className={`rounded-lg px-3 py-2 text-sm font-semibold ${isHomePage ? "bg-emerald-600 text-white" : "text-slate-200 hover:bg-white/10"
                }`}
            >
              Accueil
            </Link>
            <Link
              href="/marques"
              onClick={() => setMobileMenuOpen(false)}
              className={`rounded-lg px-3 py-2 text-sm font-semibold ${isBrandsPage ? "bg-emerald-600 text-white" : "text-slate-200 hover:bg-white/10"
                }`}
            >
              Marques
            </Link>
            <Link
              href="/categories"
              onClick={() => setMobileMenuOpen(false)}
              className={`rounded-lg px-3 py-2 text-sm font-semibold ${isCategoriesPage
                ? "bg-emerald-600 text-white"
                : "text-slate-200 hover:bg-white/10"
                }`}
            >
              Catégories
            </Link>
            <Link
              href="/promotions"
              onClick={() => setMobileMenuOpen(false)}
              className={`rounded-lg px-3 py-2 text-sm font-semibold ${isPromotionsPage
                ? "bg-emerald-600 text-white"
                : "text-slate-200 hover:bg-white/10"
                }`}
            >
              Promotions
            </Link>
            <a
              href="#contact"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-200 hover:bg-white/10"
            >
              Assistance &amp; Contact
            </a>
          </div>
        </div>
      )}
    </header>
  );
}

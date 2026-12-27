"use client";

import React, { useMemo, useRef, useState, useEffect } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  ArrowRight,
  LayoutGrid,
  Menu,
  Search,
  ShoppingCart,
  X,
  ChevronDown,
  Tag,
  Phone,
  Plus,
  Truck,
  User,
} from "lucide-react";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { Logo } from "./Logo";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { useStore } from "@/context/StoreContext";
import { useCatalog } from "@/context/CatalogContext";
import { useCustomerAuth } from "@/context/CustomerAuthContext";
import { normalizeSearchText, resolveDirectSearchRoute } from "@/data/search";
import {
  formatLocalizedPriceDA,
  localizeCategory,
  localizeProduct,
} from "@/lib/i18n/localize";

export function Header() {
  const t = useTranslations("Header");
  const tCommon = useTranslations("Common");
  const locale = useLocale() as AppLocale;
  const pathname = usePathname();
  const router = useRouter();

  const isCategoriesPage = pathname?.startsWith("/categories") ?? false;
  const isBrandsPage =
    (pathname?.startsWith("/marques") || pathname?.startsWith("/brands")) ?? false;
  const isPromotionsPage = pathname?.startsWith("/promotions") ?? false;
  const isTrackingPage =
    (pathname?.startsWith("/suivi-commande") || pathname?.startsWith("/track-order")) ??
    false;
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
  const { user, profile } = useCustomerAuth();
  const {
    products: liveProducts,
    allCategories: liveCategories,
    allOfficialBrands: liveBrands,
  } = useCatalog();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [mobileSearchFocused, setMobileSearchFocused] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const mobileSearchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (searchContainerRef.current && !searchContainerRef.current.contains(target)) {
        setSearchFocused(false);
      }
      if (mobileSearchRef.current && !mobileSearchRef.current.contains(target)) {
        setMobileSearchFocused(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const searchResults = useMemo(() => {
    const norm = normalizeSearchText(searchQuery);
    if (!norm) {
      return {
        categories: [] as typeof liveCategories,
        brands: [] as Array<{ id: string; slug: string; name: string; href: string }>,
        products: [] as typeof liveProducts,
      };
    }

    const matchedCategories = liveCategories.filter((c) => {
      const loc = localizeCategory(c, locale);
      const hay = normalizeSearchText(`${c.name} ${loc.name} ${c.slug}`);
      return hay.includes(norm);
    });

    const matchedBrands = liveBrands
      .filter((b) => {
        const hay = normalizeSearchText(`${b.displayName} ${b.wordmark} ${b.slug}`);
        return hay.includes(norm);
      })
      .map((b) => ({
        id: b.id,
        slug: b.slug,
        name: b.displayName,
        href: `/marques/${b.slug}`,
      }));

    const matchedProducts = liveProducts.filter((p) => {
      const loc = localizeProduct(p, locale);
      const hay = normalizeSearchText(
        `${p.name} ${loc.name} ${p.brand} ${p.categoryName} ${p.slug}`
      );
      return hay.includes(norm);
    });

    return {
      categories: matchedCategories,
      brands: matchedBrands,
      products: matchedProducts,
    };
  }, [searchQuery, liveProducts, liveCategories, liveBrands, locale]);
  const localizedCategories = useMemo(
    () => liveCategories.map((c) => localizeCategory(c, locale)),
    [liveCategories, locale]
  );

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
    setMobileSearchFocused(false);
    setMobileMenuOpen(false);
    router.push(targetRoute);
  };

  const closeSearchDropdowns = () => {
    setSearchFocused(false);
    setMobileSearchFocused(false);
  };

  const renderSearchDropdown = (maxHeightClass: string) => {
    if (searchQuery.trim().length === 0) return null;
    return (
      <div
        className={`absolute start-0 end-0 top-full z-50 mt-2 ${maxHeightClass} overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl`}
      >
        {totalSearchHits > 0 ? (
          <div className="divide-y divide-slate-100">
            <div className="flex items-center justify-between gap-2 bg-slate-50 px-4 py-2 text-xs font-medium text-slate-500">
              <span>{t("resultsCount", { count: totalSearchHits })}</span>
              <Link
                href={`/recherche?q=${encodeURIComponent(searchQuery.trim())}`}
                onClick={closeSearchDropdowns}
                className="inline-flex items-center gap-1 font-bold text-emerald-600 hover:underline shrink-0"
              >
                <span>{t("openSearchPage")}</span>
                <ArrowRight className="h-3 w-3 rtl:rotate-180" />
              </Link>
            </div>

            {searchResults.categories.length > 0 && (
              <div className="px-4 py-3 space-y-2">
                <span className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  <LayoutGrid className="h-3 w-3 text-emerald-600" />
                  {t("categories")}
                </span>
                <div className="flex flex-wrap gap-2">
                  {searchResults.categories.slice(0, 6).map((cat) => {
                    const locCat = localizeCategory(cat, locale);
                    return (
                      <Link
                        key={cat.slug}
                        href={`/categories/${cat.slug}`}
                        onClick={closeSearchDropdowns}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100 transition-colors"
                      >
                        <span>{locCat.name}</span>
                        <ArrowRight className="h-3 w-3 rtl:rotate-180" />
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}

            {searchResults.brands.length > 0 && (
              <div className="px-4 py-3 space-y-2">
                <span className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  <Tag className="h-3 w-3 text-emerald-600" />
                  {t("brands")}
                </span>
                <div className="flex flex-wrap gap-2">
                  {searchResults.brands.slice(0, 6).map((brand) => (
                    <Link
                      key={brand.id}
                      href={brand.href}
                      onClick={closeSearchDropdowns}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-[#0B1528] hover:border-emerald-500 hover:bg-emerald-50/60 hover:text-emerald-700 transition-colors"
                    >
                      <span>{brand.name}</span>
                      <ArrowRight className="h-3 w-3 text-emerald-600 rtl:rotate-180" />
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {searchResults.products.slice(0, 5).map((product) => {
              const locProd = localizeProduct(product, locale);
              return (
                <div
                  key={product.slug}
                  className="flex items-center justify-between gap-2.5 px-3.5 py-2.5 transition-colors hover:bg-slate-50 sm:px-4"
                >
                  <Link
                    href={`/produits/${product.slug}`}
                    onClick={closeSearchDropdowns}
                    className="flex items-center gap-2.5 min-w-0 flex-1 sm:gap-3"
                  >
                    <img
                      src={product.image}
                      alt={locProd.name}
                      className="h-10 w-12 rounded-lg object-cover bg-slate-100 shrink-0 sm:h-11 sm:w-14"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-[10px] font-semibold uppercase tracking-wider text-emerald-600 sm:text-[11px]">
                        {product.brand} • {locProd.categoryName}
                      </p>
                      <p className="truncate text-xs font-semibold text-slate-800 hover:text-emerald-700 sm:text-sm">
                        {locProd.name}
                      </p>
                    </div>
                  </Link>
                  <div className="flex items-center gap-2 shrink-0 sm:gap-2.5">
                    <span className="ltr-keep text-xs font-bold text-[#0B1528] sm:text-sm">
                      {formatLocalizedPriceDA(product.priceDA, locale)}
                    </span>
                    <button
                      type="button"
                      onClick={() => addToCart(product)}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-700 cursor-pointer sm:px-2.5 sm:text-xs"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">{t("quickAdd")}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="px-4 py-6 text-center text-sm text-slate-500 space-y-2">
            <p>{t("noSearchResults", { query: searchQuery })}</p>
            <Link
              href={`/recherche?q=${encodeURIComponent(searchQuery.trim())}`}
              onClick={closeSearchDropdowns}
              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 hover:underline"
            >
              <span>{t("openSearchPage")}</span>
              <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
            </Link>
          </div>
        )}
      </div>
    );
  };

  const handleCategoryClick = (slug: string) => {
    setActiveBrandFilter(null);
    setActiveCategoryFilter(slug);
    setMobileMenuOpen(false);
    router.push(`/categories/${slug}`);
  };

  const zeroPrice = formatLocalizedPriceDA(0, locale);

  return (
    <header className="sticky top-0 z-40 w-full bg-white shadow-xs">
      {/* Barre supérieure */}
      <div className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 sm:gap-3 lg:gap-4 px-4 py-2 sm:py-2.5 sm:px-6 lg:px-8">
          <Logo variant="light" showTagline size="header" />

          {/* Barre de recherche centrale */}
          <div ref={searchContainerRef} className="relative hidden flex-1 max-w-md lg:max-w-lg md:block">
            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50/70 transition-all focus-within:border-emerald-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-emerald-500/15"
            >
              <Search className="ms-3 h-4 w-4 shrink-0 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchFocused(true);
                }}
                onFocus={() => setSearchFocused(true)}
                placeholder={t("searchPlaceholder")}
                aria-label={t("searchPlaceholder")}
                className="w-full bg-transparent px-2.5 py-2 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label={tCommon("clearFilter")}
                  className="me-1 rounded-full p-1 text-slate-400 hover:bg-slate-200/60 hover:text-slate-600 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                type="submit"
                className="m-1 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 cursor-pointer shrink-0"
              >
                {tCommon("search")}
              </button>
            </form>

            {searchFocused && renderSearchDropdown("max-h-[75vh]")}
          </div>

          {/* Actions Droite : Sélecteur de langue + Mon compte + Panier */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            <LanguageSwitcher />

            <Link
              href={user ? "/mon-compte" : "/mon-compte/connexion"}
              aria-label={t("myAccount")}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-[#0B1528] transition-all hover:border-emerald-500/50 hover:bg-emerald-50/40"
            >
              <User className="h-4 w-4 text-emerald-600 shrink-0" />
              <span className="hidden max-w-[92px] truncate md:inline">
                {user
                  ? profile?.fullName?.split(" ")[0] || t("myAccount")
                  : t("myAccount")}
              </span>
            </Link>

            <Link
              href="/panier"
              aria-label={t("cartLabel")}
              className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-sm font-semibold text-[#0B1528] transition-all hover:border-emerald-500/50 hover:bg-emerald-50/40 sm:px-3"
            >
              <div className="relative flex items-center justify-center text-emerald-600">
                <ShoppingCart className="h-4.5 w-4.5" />
                {cartCount > 0 && (
                  <span className="absolute -end-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-emerald-600 px-1 text-[10px] font-bold text-white">
                    {cartCount}
                  </span>
                )}
              </div>
              <div className="hidden text-start sm:block leading-tight">
                <span className="block text-[11px] font-medium text-slate-500">
                  {t("cartLabel")}
                </span>
                <span className="ltr-keep block text-xs font-bold text-[#0B1528]">
                  {cartCount > 0 ? formatLocalizedPriceDA(cartTotalDA, locale) : zeroPrice}
                </span>
              </div>
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? t("closeMenu") : t("openMenu")}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 md:hidden cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Recherche Mobile */}
        <div ref={mobileSearchRef} className="relative border-t border-slate-100 px-4 py-2.5 md:hidden">
          <form
            onSubmit={handleSearchSubmit}
            className="flex items-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50 focus-within:border-emerald-500 focus-within:bg-white"
          >
            <Search className="ms-3 h-4 w-4 shrink-0 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setMobileSearchFocused(true);
              }}
              onFocus={() => setMobileSearchFocused(true)}
              placeholder={t("searchPlaceholderMobile")}
              aria-label={t("searchPlaceholderMobile")}
              className="w-full bg-transparent px-2.5 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label={tCommon("clearFilter")}
                className="me-1 rounded-full p-1 text-slate-400 hover:bg-slate-200/60 hover:text-slate-600 cursor-pointer"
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

          {mobileSearchFocused && renderSearchDropdown("max-h-[60vh] start-3 end-3")}
        </div>
      </div>

      {/* Barre de navigation secondaire sombre */}
      <nav className="hidden bg-[#0B1528] text-white md:block" aria-label={t("navHome")}>
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-1.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-5 lg:gap-8">
            <Link
              href="/"
              onClick={() => {
                setActiveCategoryFilter(null);
                setActiveBrandFilter(null);
                setSearchQuery("");
              }}
              className={`inline-flex items-center rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
                isHomePage
                  ? "bg-emerald-600 text-white shadow-xs hover:bg-emerald-500"
                  : "text-slate-200 hover:text-emerald-400"
              }`}
            >
              {t("navHome")}
            </Link>

            <Link
              href="/marques"
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
                isBrandsPage
                  ? "bg-emerald-600 text-white shadow-xs hover:bg-emerald-500"
                  : "text-slate-200 hover:text-emerald-400"
              }`}
            >
              {t("navBrands")}
            </Link>

            {/* Menu Catégories */}
            <div className="relative group">
              <Link
                href="/categories"
                className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
                  isCategoriesPage
                    ? "bg-emerald-600 text-white shadow-xs hover:bg-emerald-500"
                    : "text-slate-200 hover:text-emerald-400"
                }`}
              >
                {t("navCategories")}
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform group-hover:rotate-180 ${
                    isCategoriesPage ? "text-white" : "text-slate-400"
                  }`}
                />
              </Link>
              <div className="invisible absolute start-0 top-full z-50 w-72 pt-2 opacity-0 transition-all duration-150 group-hover:visible group-hover:opacity-100">
                <div className="max-h-96 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-2 text-slate-800 shadow-xl">
                  <Link
                    href="/categories"
                    className="mb-1 flex items-center justify-between rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
                  >
                    <span>
                      {t("allCategories")} ({localizedCategories.length})
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                  </Link>
                  {localizedCategories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleCategoryClick(cat.slug)}
                      className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-start text-xs font-semibold text-slate-700 transition-colors hover:bg-emerald-50 hover:text-emerald-700 cursor-pointer"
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
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
                isPromotionsPage
                  ? "bg-emerald-600 text-white shadow-xs hover:bg-emerald-500"
                  : "text-slate-200 hover:text-emerald-400"
              }`}
            >
              <Tag
                className={`h-3.5 w-3.5 ${
                  isPromotionsPage ? "text-white" : "text-rose-400"
                }`}
              />
              {t("navPromos")}
            </Link>
          </div>

          <div className="flex items-center gap-5">
            <Link
              href="/suivi-commande"
              className={`inline-flex items-center gap-1.5 text-xs font-semibold transition-colors ${
                isTrackingPage
                  ? "text-emerald-400"
                  : "text-slate-200 hover:text-emerald-400"
              }`}
            >
              <Truck className="h-3.5 w-3.5 text-emerald-400" />
              {t("navTrack")}
            </Link>
            <a
              href="#contact"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-200 transition-colors hover:text-emerald-400"
            >
              <Phone className="h-3.5 w-3.5 text-emerald-400" />
              {t("deliveryBadge")}
            </a>
          </div>
        </div>
      </nav>

      {/* Menu Mobile */}
      {mobileMenuOpen && (
        <div className="max-h-[78vh] overflow-y-auto border-t border-slate-800 bg-[#0B1528] px-4 py-4 text-white md:hidden">
          <div className="flex flex-col gap-2">
            <div className="mb-2 flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2">
              <span className="text-[11px] font-bold text-slate-300">
                {tCommon("languageLabel")}
              </span>
              <LanguageSwitcher compact />
            </div>

            <Link
              href={user ? "/mon-compte" : "/mon-compte/connexion"}
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-xs font-bold text-white hover:bg-white/15"
            >
              <span className="inline-flex items-center gap-2">
                <User className="h-4 w-4 text-emerald-400" />
                {user ? profile?.fullName || t("myAccount") : t("myAccount")}
              </span>
              <span className="text-[11px] font-semibold text-emerald-300">
                {user ? "→" : t("loginShort")}
              </span>
            </Link>

            <Link
              href="/panier"
              onClick={() => setMobileMenuOpen(false)}
              className="mb-1 flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-3.5 py-2.5 text-xs font-bold text-emerald-300"
            >
              <span className="inline-flex items-center gap-2">
                <ShoppingCart className="h-4 w-4 text-emerald-400" />
                {t("cartLabel")} ({cartCount})
              </span>
              <span className="ltr-keep text-white">
                {cartCount > 0 ? formatLocalizedPriceDA(cartTotalDA, locale) : zeroPrice}
              </span>
            </Link>

            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className={`rounded-lg px-3 py-2 text-sm font-semibold ${
                isHomePage ? "bg-emerald-600 text-white" : "text-slate-200 hover:bg-white/10"
              }`}
            >
              {t("navHome")}
            </Link>
            <Link
              href="/marques"
              onClick={() => setMobileMenuOpen(false)}
              className={`rounded-lg px-3 py-2 text-sm font-semibold ${
                isBrandsPage ? "bg-emerald-600 text-white" : "text-slate-200 hover:bg-white/10"
              }`}
            >
              {t("navBrands")}
            </Link>
            <Link
              href="/categories"
              onClick={() => setMobileMenuOpen(false)}
              className={`rounded-lg px-3 py-2 text-sm font-semibold ${
                isCategoriesPage
                  ? "bg-emerald-600 text-white"
                  : "text-slate-200 hover:bg-white/10"
              }`}
            >
              {t("allCategories")}
            </Link>
            <Link
              href="/promotions"
              onClick={() => setMobileMenuOpen(false)}
              className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold ${
                isPromotionsPage
                  ? "bg-emerald-600 text-white"
                  : "text-slate-200 hover:bg-white/10"
              }`}
            >
              <Tag className="h-4 w-4 text-rose-400" />
              {t("navPromos")}
            </Link>
            <Link
              href="/suivi-commande"
              onClick={() => setMobileMenuOpen(false)}
              className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold ${
                isTrackingPage
                  ? "bg-emerald-600 text-white"
                  : "text-slate-200 hover:bg-white/10"
              }`}
            >
              <Truck className="h-4 w-4 text-emerald-400" />
              {t("navTrack")}
            </Link>

            <div className="my-1 border-t border-white/10 pt-2">
              <p className="mb-2 px-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {t("categories")}
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {localizedCategories.slice(0, 6).map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleCategoryClick(cat.slug)}
                    className="truncate rounded-lg bg-white/5 px-2.5 py-2 text-start text-xs font-medium text-slate-200 hover:bg-white/10 cursor-pointer"
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-2 grid grid-cols-2 gap-2 border-t border-white/10 pt-3">
              <a
                href="tel:+213793722648"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-1.5 rounded-xl bg-white/10 px-3 py-2.5 text-xs font-bold text-white"
              >
                <Phone className="h-3.5 w-3.5 text-emerald-400" />
                <span dir="ltr">0793 72 26 48</span>
              </a>
              <a
                href="https://wa.me/213793722648"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-bold text-white"
              >
                WhatsApp
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

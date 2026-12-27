"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  LayoutGrid,
  Search,
  ShoppingCart,
  Tag,
  X,
} from "lucide-react";
import { Link, useRouter } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { normalizeSearchText } from "@/data/search";
import { useCatalog } from "@/context/CatalogContext";
import { useStore } from "@/context/StoreContext";
import {
  formatLocalizedPriceDA,
  localizeCategory,
  localizeProduct,
} from "@/lib/i18n/localize";
import { CATEGORY_TRANSLATIONS } from "@/data/translations";

export function SearchResultsClient() {
  const t = useTranslations("SearchPage");
  const tCommon = useTranslations("Common");
  const locale = useLocale() as AppLocale;
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQuery = searchParams?.get("q") ?? "";
  const [localQuery, setLocalQuery] = useState(initialQuery);
  const { addToCart, setSearchQuery } = useStore();
  const {
    products: liveProducts,
    allCategories: liveCategories,
    allOfficialBrands: liveBrands,
  } = useCatalog();

  useEffect(() => {
    setLocalQuery(initialQuery);
    setSearchQuery(initialQuery);
  }, [initialQuery, setSearchQuery]);

  const results = useMemo(() => {
    const norm = normalizeSearchText(localQuery);
    if (!norm) {
      return {
        categories: [] as typeof liveCategories,
        brands: [] as Array<{ id: string; slug: string; name: string; subtitle: string; href: string }>,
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
        subtitle: b.wordmark,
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
  }, [localQuery, liveProducts, liveCategories, liveBrands, locale]);

  const quickChips = useMemo(() => {
    const labelCat = (slug: string, fr: string) =>
      locale === "fr" ? fr : CATEGORY_TRANSLATIONS[slug]?.[locale]?.name ?? fr;
    return [
      { label: labelCat("climatiseurs", "Climatiseurs"), href: "/categories/climatiseurs" },
      { label: labelCat("refrigerateurs", "Réfrigérateurs"), href: "/categories/refrigerateurs" },
      { label: labelCat("televiseurs", "Téléviseurs"), href: "/categories/televiseurs" },
      { label: labelCat("machines-a-laver", "Machines à laver"), href: "/categories/machines-a-laver" },
      { label: "Samsung", href: "/marques/samsung" },
      { label: "LG", href: "/marques/lg" },
      { label: "Condor", href: "/marques/condor" },
      {
        label:
          locale === "ar"
            ? "هواتف Apple"
            : locale === "en"
              ? "Apple Phones"
              : "Téléphones Apple",
        href: "/categories/telephones/apple",
      },
    ];
  }, [locale]);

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
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-600">
                {t("title")}
              </span>
              <h1 className="mt-0.5 text-2xl font-black tracking-tight text-[#0B1528]">
                {localQuery.trim()
                  ? t("resultsSummary", { count: totalCount, query: localQuery.trim() })
                  : t("subtitle")}
              </h1>
            </div>
            {localQuery.trim() && (
              <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-bold text-slate-600">
                {totalCount}
              </span>
            )}
          </div>

          <form
            onSubmit={handleRefineSubmit}
            className="flex items-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50 focus-within:border-emerald-600 focus-within:bg-white"
          >
            <Search className="ms-3.5 h-4 w-4 shrink-0 text-slate-400" />
            <input
              type="search"
              value={localQuery}
              onChange={(e) => setLocalQuery(e.target.value)}
              placeholder={t("placeholder")}
              aria-label={t("placeholder")}
              className="w-full bg-transparent px-3 py-3 text-sm text-[#0B1528] placeholder:text-slate-400 focus:outline-none"
            />
            {localQuery && (
              <button
                type="button"
                onClick={() => setLocalQuery("")}
                aria-label={tCommon("clearFilter")}
                className="me-1 rounded-full p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-600 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
            <button
              type="submit"
              className="m-1.5 rounded-lg bg-emerald-600 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer shrink-0"
            >
              {tCommon("search")}
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            {quickChips.map((chip) => (
              <Link
                key={chip.href}
                href={chip.href}
                className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-semibold text-slate-600 hover:border-emerald-500 hover:text-emerald-700"
              >
                {chip.label}
              </Link>
            ))}
          </div>
        </div>

        {localQuery.trim() && totalCount === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-2xs space-y-3">
            <h2 className="text-lg font-extrabold text-[#0B1528]">
              {t("emptyTitle", { query: localQuery.trim() })}
            </h2>
            <p className="mx-auto max-w-md text-xs text-slate-500 sm:text-sm">
              {t("emptyHint")}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                href="/categories"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
              >
                <span>{t("categoriesTitle")}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </Link>
              <Link
                href="/marques"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-bold text-[#0B1528] hover:bg-slate-50"
              >
                <span>{t("brandsTitle")}</span>
              </Link>
            </div>
          </div>
        )}

        {results.categories.length > 0 && (
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <LayoutGrid className="h-4 w-4 text-emerald-600" />
              <h2 className="text-base font-extrabold text-[#0B1528]">
                {t("categoriesTitle")} ({results.categories.length})
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {results.categories.map((cat) => {
                const locCat = localizeCategory(cat, locale);
                return (
                  <Link
                    key={cat.id}
                    href={`/categories/${cat.slug}`}
                    className="group flex items-center gap-3.5 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs transition-all hover:border-emerald-500 hover:shadow-md"
                  >
                    <img
                      src={cat.image}
                      alt={locCat.name}
                      className="h-16 w-20 shrink-0 rounded-xl bg-slate-100 object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-extrabold text-[#0B1528] group-hover:text-emerald-700">
                        {locCat.name}
                      </h3>
                      <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                        {locCat.description}
                      </p>
                      <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600">
                        {tCommon("discover")}{" "}
                        <ArrowRight className="h-3 w-3 rtl:rotate-180" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {results.brands.length > 0 && (
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <Tag className="h-4 w-4 text-emerald-600" />
              <h2 className="text-base font-extrabold text-[#0B1528]">
                {t("brandsTitle")} ({results.brands.length})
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
                    <h3 dir="ltr" className="text-sm font-extrabold text-[#0B1528] group-hover:text-emerald-700">
                      {brand.name}
                    </h3>
                    <p className="mt-0.5 truncate text-[11px] text-slate-500">
                      {brand.subtitle}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-emerald-600 transition-transform group-hover:translate-x-0.5 rtl:rotate-180" />
                </Link>
              ))}
            </div>
          </section>
        )}

        {results.products.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-base font-extrabold text-[#0B1528]">
              {t("productsTitle")} ({results.products.length})
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {results.products.slice(0, 24).map((product) => {
                const locProd = localizeProduct(product, locale);
                return (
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
                          alt={locProd.name}
                          className="h-full w-full object-cover"
                        />
                      </Link>
                      <div className="mt-3 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider">
                        <span dir="ltr" className="text-emerald-700">
                          {product.brand}
                        </span>
                        <span className="text-slate-400">{locProd.categoryName}</span>
                      </div>
                      <Link
                        href={`/produits/${product.slug}`}
                        className="mt-1 block line-clamp-2 text-sm font-extrabold text-[#0B1528] hover:text-emerald-700"
                      >
                        {locProd.name}
                      </Link>
                    </div>

                    <div className="mt-3 space-y-2.5">
                      <span className="ltr-keep block text-base font-black text-[#0B1528]">
                        {formatLocalizedPriceDA(product.priceDA, locale)}
                      </span>
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/produits/${product.slug}`}
                          className="flex flex-1 items-center justify-center rounded-xl bg-emerald-600 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                        >
                          {tCommon("viewProduct")}
                        </Link>
                        <button
                          type="button"
                          onClick={() => addToCart(product)}
                          aria-label={tCommon("addToCart")}
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:border-emerald-500 hover:text-emerald-700 cursor-pointer"
                        >
                          <ShoppingCart className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

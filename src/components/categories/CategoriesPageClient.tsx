"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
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
import { useRouter } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { useCatalog } from "@/context/CatalogContext";
import { ProductCard } from "@/components/home/ProductCard";
import { localizeCategory } from "@/lib/i18n/localize";
import { CATEGORY_TRANSLATIONS } from "@/data/translations";

export function CategoriesPageClient() {
  const t = useTranslations("CategoryPages");
  const tCat = useTranslations("Categories");
  const tPay = useTranslations("PaymentOptions");
  const tCommon = useTranslations("Common");
  const locale = useLocale() as AppLocale;
  const router = useRouter();
  const { allCategories, products } = useCatalog();
  const searchParams = useSearchParams();
  const initialUnivers = searchParams?.get("univers") ?? null;
  const [categoryQuery, setCategoryQuery] = useState("");
  const [selectedSlug, setSelectedSlug] = useState<string | null>(initialUnivers);

  useEffect(() => {
    if (initialUnivers) {
      setSelectedSlug(initialUnivers);
    }
  }, [initialUnivers]);

  const quickAccessItems = useMemo(
    () => [
      {
        label:
          locale === "fr"
            ? "Téléviseurs"
            : CATEGORY_TRANSLATIONS.televiseurs?.[locale]?.name ?? "Téléviseurs",
        slug: "televiseurs",
        icon: Tv,
      },
      {
        label:
          locale === "fr"
            ? "Réfrigérateurs"
            : CATEGORY_TRANSLATIONS.refrigerateurs?.[locale]?.name ?? "Réfrigérateurs",
        slug: "refrigerateurs",
        icon: Refrigerator,
      },
      {
        label:
          locale === "fr"
            ? "Lave-linge"
            : CATEGORY_TRANSLATIONS["machines-a-laver"]?.[locale]?.name ?? "Lave-linge",
        slug: "machines-a-laver",
        icon: Waves,
      },
      {
        label:
          locale === "fr"
            ? "Climatiseurs"
            : CATEGORY_TRANSLATIONS.climatiseurs?.[locale]?.name ?? "Climatiseurs",
        slug: "climatiseurs",
        icon: Snowflake,
      },
      {
        label:
          locale === "fr"
            ? "Cuisinières & Fours"
            : CATEGORY_TRANSLATIONS.cuisinieres?.[locale]?.name ?? "Cuisinières & Fours",
        slug: "cuisinieres",
        icon: Flame,
      },
    ],
    [locale]
  );

  const localizedCategories = useMemo(
    () => allCategories.map((c) => localizeCategory(c, locale)),
    [allCategories, locale]
  );

  const visibleCategories = useMemo(() => {
    const q = categoryQuery.trim().toLowerCase();
    if (!q) return localizedCategories;
    return localizedCategories.filter(
      (cat) =>
        cat.name.toLowerCase().includes(q) ||
        cat.description.toLowerCase().includes(q)
    );
  }, [categoryQuery, localizedCategories]);

  const selectedCategory = useMemo(
    () => localizedCategories.find((c) => c.slug === selectedSlug) || null,
    [localizedCategories, selectedSlug]
  );

  const categoryProducts = useMemo(() => {
    if (!selectedSlug) return [];
    return products.filter((p) => p.categorySlug === selectedSlug);
  }, [products, selectedSlug]);

  const handleSelectUniverse = (slug: string) => {
    router.push(`/categories/${slug}`);
  };

  return (
    <>
      <section className="bg-[#0B1528] py-10 text-white sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            {t("allTitle")}
          </h1>
          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            {t("allSubtitle")}
          </p>
        </div>
      </section>

      <section className="border-b border-slate-200/70 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="relative w-full lg:max-w-xs">
            <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={categoryQuery}
              onChange={(e) => setCategoryQuery(e.target.value)}
              placeholder={tCommon("search")}
              aria-label={tCommon("search")}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 ps-10 pe-9 text-sm text-slate-800 placeholder:text-slate-400 transition-colors focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/15"
            />
            {categoryQuery && (
              <button
                type="button"
                onClick={() => setCategoryQuery("")}
                aria-label={tCommon("clearFilter")}
                className="absolute end-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {quickAccessItems.map((item) => {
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

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-600">
            {tCat("eyebrow")}
          </span>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[#0B1528] sm:text-3xl">
            {tCat("title")}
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
                  className={`group flex flex-col overflow-hidden rounded-2xl border bg-white text-start transition-all duration-200 hover:-translate-y-1 hover:shadow-lg cursor-pointer ${
                    isSelected
                      ? "border-emerald-600 ring-2 ring-emerald-500/20 shadow-md"
                      : "border-slate-200/90 hover:border-emerald-500/40"
                  }`}
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
                    <img
                      src={category.image}
                      alt={category.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    {showBadgeIcon && (
                      <span
                        aria-hidden="true"
                        className="absolute end-3 top-3 flex h-8 w-8 items-center justify-center rounded-lg bg-white/90 text-slate-700 shadow-xs backdrop-blur-xs"
                      >
                        <LayoutGrid className="h-4 w-4" />
                      </span>
                    )}
                  </div>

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
                        <span>{tCat("discover")}</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-10 text-center">
            <p className="text-base font-bold text-slate-800">{t("emptyFilter")}</p>
            <button
              type="button"
              onClick={() => setCategoryQuery("")}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {tCommon("clearFilter")}
            </button>
          </div>
        )}

        {selectedCategory && (
          <div
            id="univers-produits"
            className="mt-12 rounded-3xl border border-emerald-200 bg-emerald-50/35 p-6 sm:p-8"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="mt-0.5 text-xl font-extrabold text-[#0B1528]">
                  {selectedCategory.name} ({categoryProducts.length})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSlug(null)}
                className="inline-flex items-center gap-1.5 self-start rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer sm:self-auto"
              >
                <X className="h-3.5 w-3.5" />
                {tCommon("close")}
              </button>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {categoryProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        )}

        <div className="mt-12 overflow-hidden rounded-2xl border border-slate-200/80 border-s-4 border-s-emerald-600 bg-[#F8FAFC] p-6 sm:p-7">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100">
              <CreditCard className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-600">
                {tPay("easyBadge")}
              </span>
              <h3 className="mt-0.5 text-lg font-extrabold text-[#0B1528]">
                {tPay("easyTitle")}
              </h3>
              <p className="mt-1 text-sm text-slate-600">{tPay("easySubtitle")}</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

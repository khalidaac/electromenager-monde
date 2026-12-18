"use client";

import React, { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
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
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { useCatalog } from "@/context/CatalogContext";
import { BrandLogoMark } from "./BrandLogoMark";
import { ProductCard } from "@/components/home/ProductCard";

const POPULAR_ORDER = ["samsung", "lg", "bosch", "condor", "whirlpool", "philips"];

export function BrandsPageClient() {
  const t = useTranslations("BrandsPage");
  const tCommon = useTranslations("Common");
  const tWhy = useTranslations("WhyUs");
  const tPay = useTranslations("PaymentOptions");
  const locale = useLocale() as AppLocale;
  const { allOfficialBrands, products } = useCatalog();
  const [brandQuery, setBrandQuery] = useState("");
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);

  const visibleBrands = useMemo(() => {
    const q = brandQuery.trim().toLowerCase();
    if (!q) return allOfficialBrands;
    return allOfficialBrands.filter(
      (b) =>
        b.displayName.toLowerCase().includes(q) ||
        b.wordmark.toLowerCase().includes(q)
    );
  }, [allOfficialBrands, brandQuery]);

  const popularBrands = useMemo(
    () =>
      POPULAR_ORDER.map((slug) => allOfficialBrands.find((b) => b.slug === slug)).filter(
        (b): b is NonNullable<typeof b> => Boolean(b)
      ),
    [allOfficialBrands]
  );

  const selectedBrand = useMemo(
    () => allOfficialBrands.find((b) => b.slug === selectedSlug) || null,
    [allOfficialBrands, selectedSlug]
  );

  const brandProducts = useMemo(() => {
    if (!selectedSlug) return [];
    return products.filter((p) => p.brandSlug === selectedSlug);
  }, [products, selectedSlug]);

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
          {t("title")}
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-500">
          {t("subtitle")}
        </p>

        <div className="mx-auto mt-6 max-w-md">
          <div className="relative">
            <Search className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-600" />
            <input
              type="search"
              value={brandQuery}
              onChange={(e) => setBrandQuery(e.target.value)}
              placeholder={tCommon("search")}
              aria-label={tCommon("search")}
              className="w-full rounded-xl border border-slate-200 bg-white py-3 ps-11 pe-9 text-sm text-slate-800 shadow-2xs placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/15"
            />
            {brandQuery && (
              <button
                type="button"
                onClick={() => setBrandQuery("")}
                aria-label={tCommon("clearFilter")}
                className="absolute end-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <div className="mt-2 flex justify-end">
            <span className="text-[11px] font-semibold text-emerald-600">
              {t("allBrandsCount", { count: visibleBrands.length })}
            </span>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between border-b border-slate-200/80 pb-3">
          <h2 className="border-s-4 border-emerald-600 ps-3 text-base font-extrabold text-[#0B1528] sm:text-lg">
            {t("title")}
          </h2>
          <span className="text-xs font-medium text-slate-500">
            {t("allBrandsCount", { count: allOfficialBrands.length })}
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
                <span
                  dir="ltr"
                  className="mt-3 text-xs sm:text-[13px] font-bold text-[#0B1528] group-hover:text-emerald-700"
                >
                  {brand.displayName}
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <p className="text-sm font-bold text-slate-800">{tCommon("noResults")}</p>
            <button
              type="button"
              onClick={() => setBrandQuery("")}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t("backToBrands")}
            </button>
          </div>
        )}
      </section>

      {selectedBrand && (
        <section
          id="marque-catalogue"
          className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8"
        >
          <div className="rounded-3xl border border-emerald-200 bg-white p-6 shadow-xs sm:p-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="mt-0.5 text-xl font-extrabold text-[#0B1528]">
                  {selectedBrand.displayName} ({brandProducts.length})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSlug(null)}
                className="inline-flex items-center gap-1.5 self-start rounded-xl border border-slate-300 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer sm:self-auto"
              >
                <X className="h-3.5 w-3.5" />
                {tCommon("close")}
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
                  {tCommon("noResults")}
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between border-b border-slate-200/80 pb-3">
          <h2 className="border-s-4 border-emerald-600 ps-3 text-base font-extrabold text-[#0B1528] sm:text-lg">
            {t("officialPartner")}
          </h2>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {popularBrands.map((brand) => (
            <Link
              key={brand.id}
              href={`/marques/${brand.slug}`}
              className="group flex items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 text-start transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-500/40 hover:shadow-md"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded-xl bg-[#F8FAFC] px-2">
                  <BrandLogoMark brand={brand} compact />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span dir="ltr" className="truncate text-sm font-bold text-[#0B1528] group-hover:text-emerald-700">
                      {brand.popularTitle || brand.displayName}
                    </span>
                    {brand.officialBadge && (
                      <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-emerald-700">
                        {t("officialPartner")}
                      </span>
                    )}
                  </div>
                  <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                    {t("viewCatalog", { brand: brand.displayName })}
                    <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5 rtl:rotate-180" />
                  </span>
                </div>
              </div>

              <Store className="h-4.5 w-4.5 shrink-0 text-slate-300 transition-colors group-hover:text-emerald-500" />
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <div className="flex items-start gap-4 rounded-2xl border border-slate-200/80 bg-white p-6">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Award className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#0B1528]">{tWhy("adv1Title")}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                {tWhy("adv1Desc")}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4 rounded-2xl border border-slate-200/80 bg-white p-6">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#0B1528]">{tWhy("adv2Title")}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                {tWhy("adv2Desc")}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4 rounded-2xl border border-slate-200/80 bg-white p-6">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <PackageCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#0B1528]">{tWhy("adv4Title")}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                {tWhy("adv4Desc")}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0B1528] via-[#0E1E34] to-[#0B3538] px-7 py-9 text-white shadow-xl sm:px-10 sm:py-11">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -end-20 -top-20 h-64 w-64 rounded-full bg-emerald-500/15 blur-3xl"
          />
          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <span className="inline-flex items-center rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                {tPay("easyBadge")}
              </span>
              <h2 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
                {tPay("easyTitle")}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                {tPay("easySubtitle")}
              </p>
            </div>

            <Link
              href="/#paiement"
              className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-600/20 transition-all hover:bg-emerald-500 lg:self-auto"
            >
              <span>{tCommon("discover")}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

"use client";

import React from "react";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { useCatalog } from "@/context/CatalogContext";
import { useStore } from "@/context/StoreContext";
import { localizeBrand } from "@/lib/i18n/localize";

export function BrandsSection() {
  const t = useTranslations("Brands");
  const locale = useLocale() as AppLocale;
  const { brands } = useCatalog();
  const { activeBrandFilter, setActiveBrandFilter, setActiveCategoryFilter } = useStore();

  const localizedBrands = brands.map((b) => localizeBrand(b, locale));

  const handleSelectBrand = (slug: string) => {
    setActiveCategoryFilter(null);
    setActiveBrandFilter(activeBrandFilter === slug ? null : slug);
    document.getElementById("catalogue-apercu")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section id="marques" className="border-y border-slate-200/70 bg-[#F8FAFC] py-9">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-600">
              {t("eyebrow")}
            </span>
            <h2 className="mt-0.5 text-xl font-extrabold tracking-tight text-[#0B1528] sm:text-2xl">
              {t("title")}
            </h2>
            <p className="mt-1 max-w-2xl text-xs sm:text-sm text-slate-500">
              {t("subtitle")}
            </p>
          </div>

          <span className="inline-flex items-center self-start rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700 sm:self-auto">
            {t("badgeCount")}
          </span>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {localizedBrands.map((brand) => {
            const isSelected = activeBrandFilter === brand.slug;
            return (
              <button
                key={brand.id}
                type="button"
                onClick={() => handleSelectBrand(brand.slug)}
                className={`group flex flex-col items-center justify-between rounded-xl border bg-white px-3.5 py-4 text-center transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md cursor-pointer ${
                  isSelected
                    ? "border-emerald-600 ring-2 ring-emerald-500/20 shadow-sm"
                    : "border-slate-200/80 hover:border-emerald-500/50"
                }`}
              >
                <div className="space-y-1">
                  <span
                    dir="ltr"
                    className="block text-sm font-extrabold tracking-tight text-[#0B1528] transition-colors group-hover:text-emerald-700 sm:text-base"
                  >
                    {brand.name}
                  </span>
                  <span className="block text-[10px] font-medium text-slate-500">
                    {brand.tagline}
                  </span>
                </div>

                <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600">
                  <span>{isSelected ? t("selected") : t("viewProducts")}</span>
                  <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-7 flex justify-center">
          <Link
            href="/marques"
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-600 bg-white px-5 py-2.5 text-xs font-bold text-emerald-700 transition-all hover:bg-emerald-50 sm:text-sm"
          >
            <span>{t("seeAll")}</span>
            <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </Link>
        </div>
      </div>
    </section>
  );
}

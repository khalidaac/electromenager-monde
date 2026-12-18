"use client";

import React from "react";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { useCatalog } from "@/context/CatalogContext";
import { localizeCategory } from "@/lib/i18n/localize";

export function CategoriesSection() {
  const t = useTranslations("Categories");
  const locale = useLocale() as AppLocale;
  const { categories } = useCatalog();

  const localizedCategories = categories.map((c) => localizeCategory(c, locale));

  return (
    <section id="categories" className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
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

        <span className="inline-flex items-center self-start rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-semibold text-slate-600 sm:self-auto">
          {t("countBadge", { count: localizedCategories.length })}
        </span>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
        {localizedCategories.map((category) => (
          <Link
            key={category.id}
            href={`/categories/${category.slug}`}
            className="group flex flex-col overflow-hidden rounded-xl border border-slate-200/90 bg-white text-start transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-500/50 hover:shadow-md"
          >
            <div className="relative h-28 w-full overflow-hidden bg-slate-100 sm:h-36">
              <img
                src={category.image}
                alt={category.name}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <span className="absolute end-2 top-2 rounded-full bg-[#0B1528]/85 px-2 py-0.5 text-[9px] font-semibold text-white backdrop-blur-xs sm:end-2.5 sm:top-2.5 sm:px-2.5 sm:text-[10px]">
                {t("productCount", { count: category.productCount })}
              </span>
            </div>

            <div className="flex flex-1 flex-col justify-between p-3 sm:p-3.5">
              <div>
                <h3 className="text-xs font-bold text-[#0B1528] transition-colors group-hover:text-emerald-700 sm:text-sm">
                  {category.name}
                </h3>
                <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-slate-500 sm:text-xs">
                  {category.description}
                </p>
              </div>

              <div className="mt-3 border-t border-slate-100 pt-2">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600">
                  <span>{t("discover")}</span>
                  <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-7 flex justify-center">
        <Link
          href="/categories"
          className="inline-flex items-center gap-2 rounded-xl border border-emerald-600 bg-white px-5 py-2.5 text-xs font-bold text-emerald-700 transition-all hover:bg-emerald-50 sm:text-sm"
        >
          <span>{t("seeAll")}</span>
          <ArrowRight className="h-4 w-4 rtl:rotate-180" />
        </Link>
      </div>
    </section>
  );
}

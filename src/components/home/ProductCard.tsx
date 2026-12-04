"use client";

import React from "react";
import { useLocale, useTranslations } from "next-intl";
import { ShoppingCart, Star } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import type { Product } from "@/types/ecommerce";
import { useStore } from "@/context/StoreContext";
import { WarrantyBadge } from "@/components/ui/WarrantyBadge";
import { resolveProductWarranty } from "@/data/warranty";
import { formatLocalizedPriceDA, localizeProduct } from "@/lib/i18n/localize";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const t = useTranslations("ProductCard");
  const locale = useLocale() as AppLocale;
  const { addToCart } = useStore();

  const localized = localizeProduct(product, locale);
  const warrantyInfo = resolveProductWarranty(product, locale);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-2.5 transition-all duration-200 hover:-translate-y-1 hover:border-emerald-500/40 hover:shadow-lg sm:p-3.5">
      {/* Zone Image (jamais retournée en RTL) */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#F4F7FA]">
        <img
          src={product.image}
          alt={localized.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {localized.badgeLabel && (
          <span className="absolute start-2 top-2 rounded-md bg-rose-600 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-white shadow-xs sm:start-2.5 sm:top-2.5 sm:px-2.5 sm:py-1 sm:text-[10px]">
            {localized.badgeLabel}
          </span>
        )}
      </div>

      {/* Infos Produit */}
      <div className="mt-2.5 flex flex-1 flex-col justify-between sm:mt-3.5">
        <div>
          <div className="flex items-center justify-between gap-1.5 text-[10px] font-bold uppercase tracking-wider sm:gap-2 sm:text-[11px]">
            <span dir="ltr" className="truncate text-[#0B1528]">
              {product.brand}
            </span>
            <span className="hidden truncate text-slate-400 sm:inline">
              {localized.categoryName}
            </span>
          </div>

          <Link href={`/produits/${product.slug}`} className="block">
            <h3 className="mt-1 line-clamp-2 min-h-[2.25rem] text-xs font-bold leading-snug text-[#0B1528] group-hover:text-emerald-700 transition-colors sm:mt-1.5 sm:min-h-[2.5rem] sm:text-sm">
              {localized.name}
            </h3>
          </Link>

          <div className="mt-1.5 flex items-center gap-1 sm:mt-2 sm:gap-1.5">
            <div
              className="flex items-center text-amber-400"
              aria-label={t("ratingAria", { rating: product.rating })}
            >
              {Array.from({ length: 5 }).map((_, idx) => (
                <Star key={idx} className="h-3 w-3 fill-current sm:h-3.5 sm:w-3.5" />
              ))}
            </div>
            <span className="text-[11px] font-semibold text-slate-700 sm:text-xs">
              {product.rating}
            </span>
            <span className="text-[10px] text-slate-400 sm:text-[11px]">
              ({product.reviewCount})
            </span>
          </div>

          <div className="mt-1.5">
            <WarrantyBadge
              warrantyInput={product}
              locale={locale}
              variant="badge"
              className="max-w-full truncate"
            />
          </div>
        </div>

        {/* Prix & Mensualité */}
        <div className="mt-2.5 space-y-2 sm:mt-3 sm:space-y-2.5">
          <div className="flex flex-wrap items-baseline gap-1.5 sm:gap-2">
            <span className="ltr-keep text-sm font-extrabold tracking-tight text-[#0B1528] sm:text-lg">
              {formatLocalizedPriceDA(product.priceDA, locale)}
            </span>
            {product.originalPriceDA && (
              <span className="ltr-keep text-[10px] font-medium text-slate-400 line-through sm:text-xs">
                {formatLocalizedPriceDA(product.originalPriceDA, locale)}
              </span>
            )}
          </div>

          <div className="flex items-center justify-between gap-1 rounded-lg border border-emerald-100 bg-emerald-50/70 px-2 py-1 text-[10px] sm:px-2.5 sm:py-1.5 sm:text-[11px]">
            <span className="truncate font-semibold text-emerald-800">
              {t("fromMonthly", {
                price: formatLocalizedPriceDA(product.monthlyPriceDA, locale),
              })}
            </span>
            {product.discountPercent ? (
              <span
                dir="ltr"
                className="shrink-0 rounded bg-emerald-600 px-1.5 py-0.5 text-[9px] font-bold text-white sm:text-[10px]"
              >
                -{product.discountPercent}%
              </span>
            ) : (
              <span
                className={`shrink-0 font-bold ${
                  warrantyInfo.isLocal ? "text-emerald-700" : "text-amber-700"
                }`}
              >
                {warrantyInfo.shortLabel}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => addToCart(product)}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-2 py-2 text-[11px] font-bold text-white shadow-xs transition-colors hover:bg-emerald-700 active:scale-[0.99] cursor-pointer sm:gap-2 sm:py-2.5 sm:text-xs"
          >
            <ShoppingCart className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
            <span className="truncate">{t("addToCart")}</span>
          </button>
        </div>
      </div>
    </article>
  );
}

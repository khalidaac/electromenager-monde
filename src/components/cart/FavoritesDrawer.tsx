"use client";

import React from "react";
import { useLocale, useTranslations } from "next-intl";
import { Heart, ShoppingCart, Trash2, X } from "lucide-react";
import type { AppLocale } from "@/i18n/routing";
import { useStore } from "@/context/StoreContext";
import { useCatalog } from "@/context/CatalogContext";
import { formatLocalizedPriceDA, localizeProduct } from "@/lib/i18n/localize";

export function FavoritesDrawer() {
  const t = useTranslations("Cart");
  const tCommon = useTranslations("Common");
  const locale = useLocale() as AppLocale;

  const {
    favorites,
    isFavoritesOpen,
    setIsFavoritesOpen,
    toggleFavorite,
    addToCart,
    setIsCartOpen,
  } = useStore();

  const { products } = useCatalog();

  if (!isFavoritesOpen) return null;

  const favoriteProducts = products.filter((p) => favorites.includes(p.id));

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={t("favoritesTitle")}
    >
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
        onClick={() => setIsFavoritesOpen(false)}
      />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-500">
              <Heart className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#0B1528]">
                {t("favoritesTitle")}
              </h2>
              <p className="text-xs text-slate-500">
                {t("itemsCount", { count: favoriteProducts.length })}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsFavoritesOpen(false)}
            aria-label={tCommon("close")}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {favoriteProducts.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-400">
                <Heart className="h-8 w-8" />
              </div>
              <p className="text-base font-bold text-slate-800">
                {t("emptyFavorites")}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {favoriteProducts.map((product) => {
                const locProd = localizeProduct(product, locale);
                return (
                  <div
                    key={product.id}
                    className="flex gap-3.5 rounded-2xl border border-slate-200 bg-white p-3"
                  >
                    <img
                      src={product.image}
                      alt={locProd.name}
                      className="h-20 w-24 shrink-0 rounded-xl bg-slate-100 object-cover"
                    />
                    <div className="flex flex-1 flex-col justify-between min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">
                            {product.brand}
                          </span>
                          <h3 className="truncate text-sm font-semibold text-slate-800">
                            {locProd.name}
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleFavorite(product.id, locProd.name)}
                          aria-label={t("remove")}
                          className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-2 flex items-center justify-between gap-2">
                        <span className="ltr-keep text-sm font-extrabold text-[#0B1528]">
                          {formatLocalizedPriceDA(product.priceDA, locale)}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            addToCart(product);
                            setIsFavoritesOpen(false);
                            setIsCartOpen(true);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                        >
                          <ShoppingCart className="h-3.5 w-3.5" />
                          {tCommon("addToCart")}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}

"use client";

import React from "react";
import { Heart, ShoppingCart, Trash2, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { PRODUCTS, formatPriceDA } from "@/data/catalog";

export function FavoritesDrawer() {
  const {
    favorites,
    isFavoritesOpen,
    setIsFavoritesOpen,
    toggleFavorite,
    addToCart,
    setIsCartOpen,
  } = useStore();

  if (!isFavoritesOpen) return null;

  const favoriteProducts = PRODUCTS.filter((p) => favorites.includes(p.id));

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Favoris">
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
              <h2 className="text-base font-bold text-[#0B1528]">Mes Favoris</h2>
              <p className="text-xs text-slate-500">
                {favoriteProducts.length} produit{favoriteProducts.length > 1 ? "s" : ""} enregistré
                {favoriteProducts.length > 1 ? "s" : ""}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsFavoritesOpen(false)}
            aria-label="Fermer les favoris"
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
              <p className="text-base font-bold text-slate-800">Aucun favori pour le moment</p>
              <p className="mt-1.5 max-w-xs text-sm text-slate-500">
                Cliquez sur le cœur d&apos;un appareil pour le retrouver facilement ici.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {favoriteProducts.map((product) => (
                <div
                  key={product.id}
                  className="flex gap-3.5 rounded-2xl border border-slate-200 bg-white p-3"
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-20 w-24 shrink-0 rounded-xl bg-slate-100 object-cover"
                  />
                  <div className="flex flex-1 flex-col justify-between min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">
                          {product.brand}
                        </span>
                        <h3 className="truncate text-sm font-semibold text-slate-800">
                          {product.name}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleFavorite(product.id, product.name)}
                        aria-label={`Retirer ${product.name} des favoris`}
                        className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="text-sm font-extrabold text-[#0B1528]">
                        {formatPriceDA(product.priceDA)}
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
                        Ajouter
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}

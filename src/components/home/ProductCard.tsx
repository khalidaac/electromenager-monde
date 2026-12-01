"use client";

import React from "react";
import Link from "next/link";
import { ShoppingCart, Star } from "lucide-react";
import type { Product } from "@/types/ecommerce";
import { formatPriceDA } from "@/data/catalog";
import { useStore } from "@/context/StoreContext";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useStore();

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-3.5 transition-all duration-200 hover:-translate-y-1 hover:border-emerald-500/40 hover:shadow-lg">
      {/* Zone Image */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#F4F7FA]">
        <img
          src={product.image}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Badge promo / statut */}
        {product.badgeLabel && (
          <span className="absolute left-2.5 top-2.5 rounded-md bg-rose-600 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white shadow-xs">
            {product.badgeLabel}
          </span>
        )}
      </div>

      {/* Infos Produit */}
      <div className="mt-3.5 flex flex-1 flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider">
            <span className="text-[#0B1528]">{product.brand}</span>
            <span className="text-slate-400">{product.categoryName}</span>
          </div>

          <Link href={`/produits/${product.slug}`} className="block">
            <h3 className="mt-1.5 line-clamp-2 min-h-[2.5rem] text-sm font-bold leading-snug text-[#0B1528] group-hover:text-emerald-700 transition-colors">
              {product.name}
            </h3>
          </Link>

          {/* Avis */}
          <div className="mt-2 flex items-center gap-1.5">
            <div className="flex items-center text-amber-400" aria-label={`Note ${product.rating} sur 5`}>
              {Array.from({ length: 5 }).map((_, idx) => (
                <Star key={idx} className="h-3.5 w-3.5 fill-current" />
              ))}
            </div>
            <span className="text-xs font-semibold text-slate-700">{product.rating}</span>
            <span className="text-[11px] text-slate-400">({product.reviewCount})</span>
          </div>
        </div>

        {/* Prix & Mensualité */}
        <div className="mt-3 space-y-2.5">
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="text-lg font-extrabold tracking-tight text-[#0B1528]">
              {formatPriceDA(product.priceDA)}
            </span>
            {product.originalPriceDA && (
              <span className="text-xs font-medium text-slate-400 line-through">
                {formatPriceDA(product.originalPriceDA)}
              </span>
            )}
          </div>

          <div className="flex items-center justify-between rounded-lg border border-emerald-100 bg-emerald-50/70 px-2.5 py-1.5 text-[11px]">
            <span className="font-semibold text-emerald-800">
              Dès {formatPriceDA(product.monthlyPriceDA)}/mois
            </span>
            {product.discountPercent ? (
              <span className="rounded bg-emerald-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                -{product.discountPercent}%
              </span>
            ) : (
              <span className="font-bold text-emerald-700">
                {product.warrantyMonths ?? 12} mois
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => addToCart(product)}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-emerald-700 active:scale-[0.99] cursor-pointer"
          >
            <ShoppingCart className="h-4 w-4" />
            <span>Ajouter au panier</span>
          </button>
        </div>
      </div>
    </article>
  );
}

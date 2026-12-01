"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Copy,
  Edit3,
  LayoutGrid,
  List,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { ProductFormModal } from "@/components/admin/ProductFormModal";
import { useAdmin } from "@/lib/admin/AdminContext";
import type { AdminProduct } from "@/lib/admin/types";
import { formatDA, getStockLevel } from "@/lib/admin/utils";

export default function AdminProductsPage() {
  const {
    products,
    categories,
    brands,
    deleteProduct,
    duplicateProduct,
  } = useAdmin();

  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [brandFilter, setBrandFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState("all");
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<AdminProduct | null>(null);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("q");
    if (q) setSearch(q);
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (catFilter !== "all" && p.categorySlug !== catFilter) return false;
      if (brandFilter !== "all" && p.brandSlug !== brandFilter) return false;
      const lvl = getStockLevel(p);
      if (stockFilter !== "all" && lvl !== stockFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q)
      );
    });
  }, [products, search, catFilter, brandFilter, stockFilter]);

  return (
    <AdminShell
      title="Catalogue produits"
      subtitle="Créez, modifiez, dupliquez et organisez tous les produits, prix en DA, couleurs et stocks."
      actions={
        <button
          type="button"
          onClick={() => {
            setEditingProduct(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Ajouter un produit
        </button>
      }
    >
      {/* Barre de filtres */}
      <div className="mb-5 grid grid-cols-1 gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs md:grid-cols-12">
        <div className="relative md:col-span-4">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Nom du produit, SKU, marque..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs sm:text-sm text-[#0B1528] focus:border-emerald-600 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="md:col-span-3">
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0B1528]"
          >
            <option value="all">Toutes catégories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <select
            value={brandFilter}
            onChange={(e) => setBrandFilter(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0B1528]"
          >
            <option value="all">Toutes marques</option>
            {brands.map((b) => (
              <option key={b.id} value={b.slug}>
                {b.displayName}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <select
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0B1528]"
          >
            <option value="all">Tous stocks</option>
            <option value="ok">En stock</option>
            <option value="low">Stock faible</option>
            <option value="out">Rupture</option>
          </select>
        </div>

        <div className="flex items-center justify-end gap-1 md:col-span-1">
          <button
            type="button"
            onClick={() => setViewMode("table")}
            aria-label="Vue tableau"
            className={`rounded-xl p-2 cursor-pointer ${
              viewMode === "table"
                ? "bg-[#0B1528] text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            <List className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setViewMode("grid")}
            aria-label="Vue grille"
            className={`rounded-xl p-2 cursor-pointer ${
              viewMode === "grid"
                ? "bg-[#0B1528] text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            <LayoutGrid className="h-4 w-4" />
          </button>
        </div>
      </div>

      {viewMode === "table" ? (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Produit</th>
                  <th className="px-4 py-3">Catégorie / Marque</th>
                  <th className="px-4 py-3">Prix Cash (DA)</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3">Couleurs</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((product) => {
                  const lvl = getStockLevel(product);
                  return (
                    <tr key={product.id} className="hover:bg-slate-50/80">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={product.image}
                            alt={product.name}
                            className="h-12 w-14 shrink-0 rounded-xl border border-slate-200 bg-slate-50 object-cover"
                          />
                          <div className="min-w-0 max-w-xs">
                            <p className="truncate font-bold text-[#0B1528]">
                              {product.name}
                            </p>
                            <p className="font-mono text-[10px] text-slate-400">
                              SKU : {product.sku} • Garantie {product.warrantyMonths}m
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3">
                        <div className="font-semibold text-[#0B1528]">
                          {product.categoryName}
                        </div>
                        <div className="text-[11px] font-bold text-emerald-700">
                          {product.brand}
                        </div>
                      </td>

                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="font-extrabold text-[#0B1528]">
                          {formatDA(product.priceDA)}
                        </div>
                        {product.originalPriceDA && (
                          <div className="text-[10px] text-slate-400 line-through">
                            {formatDA(product.originalPriceDA)}
                          </div>
                        )}
                      </td>

                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            lvl === "out"
                              ? "bg-rose-100 text-rose-700"
                              : lvl === "low"
                                ? "bg-amber-100 text-amber-800"
                                : "bg-emerald-50 text-emerald-700"
                          }`}
                        >
                          {lvl === "out"
                            ? "Rupture (0)"
                            : `${product.stockQuantity} en stock`}
                        </span>
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1 max-w-44">
                          {product.colors.slice(0, 3).map((col) => (
                            <span
                              key={col}
                              className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-700"
                            >
                              {col}
                            </span>
                          ))}
                        </div>
                      </td>

                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            title="Modifier"
                            onClick={() => {
                              setEditingProduct(product);
                              setModalOpen(true);
                            }}
                            className="rounded-lg border border-slate-200 p-1.5 text-[#0B1528] hover:bg-slate-100 cursor-pointer"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            title="Dupliquer"
                            onClick={() => duplicateProduct(product.id)}
                            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 cursor-pointer"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            title="Supprimer"
                            onClick={() => {
                              if (
                                window.confirm(
                                  `Supprimer le produit « ${product.name} » ?`
                                )
                              ) {
                                deleteProduct(product.id);
                              }
                            }}
                            className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((product) => {
            const lvl = getStockLevel(product);
            return (
              <div
                key={product.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs"
              >
                <div>
                  <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-slate-100">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-cover"
                    />
                    <span
                      className={`absolute right-2 top-2 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        lvl === "out"
                          ? "bg-rose-600 text-white"
                          : lvl === "low"
                            ? "bg-amber-500 text-white"
                            : "bg-emerald-600 text-white"
                      }`}
                    >
                      {lvl === "out" ? "Rupture" : `${product.stockQuantity} u.`}
                    </span>
                  </div>
                  <p className="mt-3 text-[11px] font-bold uppercase text-emerald-700">
                    {product.brand} • {product.categoryName}
                  </p>
                  <h3 className="mt-1 line-clamp-2 text-sm font-bold text-[#0B1528]">
                    {product.name}
                  </h3>
                  <p className="mt-2 text-base font-extrabold text-[#0B1528]">
                    {formatDA(product.priceDA)}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProduct(product);
                      setModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-bold text-[#0B1528] hover:bg-slate-200 cursor-pointer"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Éditer
                  </button>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => duplicateProduct(product.id)}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
                      title="Dupliquer"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Supprimer « ${product.name} » ?`)) {
                          deleteProduct(product.id);
                        }
                      }}
                      className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer"
                      title="Supprimer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ProductFormModal
        open={modalOpen}
        editingProduct={editingProduct}
        onClose={() => setModalOpen(false)}
      />
    </AdminShell>
  );
}

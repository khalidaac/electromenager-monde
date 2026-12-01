"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  Boxes,
  CheckCircle2,
  Download,
  Minus,
  Plus,
  Search,
  XCircle,
} from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { StatCard } from "@/components/admin/StatCard";
import { useAdmin } from "@/lib/admin/AdminContext";
import { formatDA, getStockLevel } from "@/lib/admin/utils";

export default function AdminStocksPage() {
  const { products, adjustStock, updateProduct } = useAdmin();

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "ok" | "low" | "out">("all");

  const stats = useMemo(() => {
    const totalUnits = products.reduce((s, p) => s + p.stockQuantity, 0);
    const totalValueDA = products.reduce(
      (s, p) => s + p.stockQuantity * p.priceDA,
      0
    );
    const lowCount = products.filter((p) => getStockLevel(p) === "low").length;
    const outCount = products.filter((p) => getStockLevel(p) === "out").length;
    return { totalUnits, totalValueDA, lowCount, outCount };
  }, [products]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const lvl = getStockLevel(p);
      if (filter !== "all" && lvl !== filter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q)
      );
    });
  }, [products, search, filter]);

  const exportCsv = () => {
    const header = "SKU;Produit;Marque;Catégorie;Stock;Seuil alerte;Prix DA;Statut\n";
    const rows = products
      .map((p) => {
        const lvl = getStockLevel(p);
        const label =
          lvl === "out" ? "Rupture" : lvl === "low" ? "Stock faible" : "Disponible";
        return `"${p.sku}";"${p.name.replace(/"/g, '""')}";"${p.brand}";"${p.categoryName}";${p.stockQuantity};${p.lowStockThreshold};${p.priceDA};"${label}"`;
      })
      .join("\n");
    const blob = new Blob(["\uFEFF" + header + rows], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "inventaire-electromenager-monde.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AdminShell
      title="Gestion des stocks"
      subtitle="Contrôlez les quantités disponibles, les seuils d'alerte et les ruptures en temps réel."
      actions={
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-[#0B1528] hover:bg-slate-50 cursor-pointer"
        >
          <Download className="h-4 w-4 text-emerald-600" />
          Exporter CSV
        </button>
      }
    >
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Unités en stock"
          value={String(stats.totalUnits)}
          subtitle={`Valeur : ${formatDA(stats.totalValueDA)}`}
          icon={Boxes}
          accent="emerald"
        />
        <StatCard
          title="Stock satisfaisant"
          value={String(products.length - stats.lowCount - stats.outCount)}
          subtitle="au-dessus du seuil"
          icon={CheckCircle2}
          accent="sky"
        />
        <StatCard
          title="Alertes stock faible"
          value={String(stats.lowCount)}
          subtitle="réapprovisionnement conseillé"
          icon={AlertTriangle}
          accent="amber"
        />
        <StatCard
          title="Ruptures de stock"
          value={String(stats.outCount)}
          subtitle="indisponibles à la vente"
          icon={XCircle}
          accent="rose"
        />
      </div>

      {/* Filtres */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher SKU, produit, marque..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs sm:text-sm text-[#0B1528]"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              { key: "all", label: `Tous (${products.length})` },
              { key: "ok", label: "Disponibles" },
              { key: "low", label: `Stock faible (${stats.lowCount})` },
              { key: "out", label: `Rupture (${stats.outCount})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-bold cursor-pointer ${
                filter === tab.key
                  ? "bg-[#0B1528] text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tableau stocks */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Produit</th>
                <th className="px-4 py-3">SKU</th>
                <th className="px-4 py-3">État</th>
                <th className="px-4 py-3">Quantité</th>
                <th className="px-4 py-3">Seuil d&apos;alerte</th>
                <th className="px-4 py-3 text-right">Valeur stock</th>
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
                          className="h-10 w-12 shrink-0 rounded-lg border border-slate-200 bg-slate-50 object-cover"
                        />
                        <div className="min-w-0 max-w-xs">
                          <p className="truncate font-bold text-[#0B1528]">
                            {product.name}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {product.brand} • {product.categoryName}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3 font-mono text-[11px] font-semibold text-slate-600">
                      {product.sku}
                    </td>

                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          lvl === "out"
                            ? "bg-rose-100 text-rose-700"
                            : lvl === "low"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        {lvl === "out"
                          ? "Rupture"
                          : lvl === "low"
                            ? "Stock faible"
                            : "En stock"}
                      </span>
                    </td>

                    <td className="px-4 py-3">
                      <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
                        <button
                          type="button"
                          onClick={() =>
                            adjustStock(product.id, product.stockQuantity - 1)
                          }
                          className="rounded-lg p-1 text-slate-600 hover:bg-white cursor-pointer"
                          aria-label="Retirer 1"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <input
                          type="number"
                          min={0}
                          value={product.stockQuantity}
                          onChange={(e) =>
                            adjustStock(product.id, Number(e.target.value) || 0)
                          }
                          className="w-14 bg-transparent text-center text-xs font-extrabold text-[#0B1528] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            adjustStock(product.id, product.stockQuantity + 1)
                          }
                          className="rounded-lg p-1 text-slate-600 hover:bg-white cursor-pointer"
                          aria-label="Ajouter 1"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      <input
                        type="number"
                        min={1}
                        value={product.lowStockThreshold}
                        onChange={(e) =>
                          updateProduct(product.id, {
                            lowStockThreshold: Math.max(1, Number(e.target.value) || 1),
                          })
                        }
                        className="w-16 rounded-lg border border-slate-200 px-2 py-1 text-center text-xs font-bold text-[#0B1528]"
                      />
                    </td>

                    <td className="px-4 py-3 text-right font-extrabold text-[#0B1528] whitespace-nowrap">
                      {formatDA(product.stockQuantity * product.priceDA)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}

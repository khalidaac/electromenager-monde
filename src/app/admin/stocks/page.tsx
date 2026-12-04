"use client";

import React, { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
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
import { useAdminI18n } from "@/lib/admin/AdminI18nContext";
import { getStockLevel } from "@/lib/admin/utils";
import { formatLocalizedPriceDA, localizeProduct } from "@/lib/i18n/localize";

export default function AdminStocksPage() {
  const { products, adjustStock, updateProduct } = useAdmin();
  const { adminLocale } = useAdminI18n();
  const t = useTranslations("Admin.stocksPage");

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
      const localized = localizeProduct(p, adminLocale);
      return (
        p.name.toLowerCase().includes(q) ||
        localized.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q)
      );
    });
  }, [products, search, filter, adminLocale]);

  const exportCsv = () => {
    const header = "SKU;Produit;Marque;Catégorie;Stock;Seuil alerte;Prix DA;Statut\n";
    const rows = products
      .map((p) => {
        const lvl = getStockLevel(p);
        const label =
          lvl === "out" ? t("stateOut") : lvl === "low" ? t("stateLow") : t("stateOk");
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
      title={t("title")}
      subtitle={t("subtitle")}
      actions={
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-[#0B1528] hover:bg-slate-50 cursor-pointer"
        >
          <Download className="h-4 w-4 text-emerald-600" />
          {t("exportCsv")}
        </button>
      }
    >
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title={t("kpiUnits")}
          value={String(stats.totalUnits)}
          subtitle={t("valueSub", {
            amount: formatLocalizedPriceDA(stats.totalValueDA, adminLocale),
          })}
          icon={Boxes}
          accent="emerald"
        />
        <StatCard
          title={t("kpiOk")}
          value={String(products.length - stats.lowCount - stats.outCount)}
          subtitle={t("aboveThreshold")}
          icon={CheckCircle2}
          accent="sky"
        />
        <StatCard
          title={t("kpiLow")}
          value={String(stats.lowCount)}
          subtitle={t("restockRec")}
          icon={AlertTriangle}
          accent="amber"
        />
        <StatCard
          title={t("kpiOut")}
          value={String(stats.outCount)}
          subtitle={t("unavailable")}
          icon={XCircle}
          accent="rose"
        />
      </div>

      {/* Filtres */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("searchPlaceholder")}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 ps-9 pe-3 text-xs sm:text-sm text-[#0B1528]"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              { key: "all", label: t("tabAll", { count: products.length }) },
              { key: "ok", label: t("tabOk") },
              { key: "low", label: t("tabLow", { count: stats.lowCount }) },
              { key: "out", label: t("tabOut", { count: stats.outCount }) },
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
          <table className="w-full text-start text-xs">
            <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">{t("colProduct")}</th>
                <th className="px-4 py-3">{t("colSku")}</th>
                <th className="px-4 py-3">{t("colState")}</th>
                <th className="px-4 py-3">{t("colQty")}</th>
                <th className="px-4 py-3">{t("colThreshold")}</th>
                <th className="px-4 py-3 text-end">{t("colValue")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((product) => {
                const lvl = getStockLevel(product);
                const localized = localizeProduct(product, adminLocale);
                return (
                  <tr key={product.id} className="hover:bg-slate-50/80">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={product.image}
                          alt={localized.name}
                          className="h-10 w-12 shrink-0 rounded-lg border border-slate-200 bg-slate-50 object-cover"
                        />
                        <div className="min-w-0 max-w-xs">
                          <p className="truncate font-bold text-[#0B1528]">
                            {localized.name}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {product.brand} • {localized.categoryName}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3 font-mono text-[11px] font-semibold text-slate-600" dir="ltr">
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
                          ? t("stateOut")
                          : lvl === "low"
                            ? t("stateLow")
                            : t("stateOk")}
                      </span>
                    </td>

                    <td className="px-4 py-3">
                      <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1" dir="ltr">
                        <button
                          type="button"
                          onClick={() =>
                            adjustStock(product.id, product.stockQuantity - 1)
                          }
                          className="rounded-lg p-1 text-slate-600 hover:bg-white cursor-pointer"
                          aria-label={t("minusOne")}
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <input
                          type="number"
                          dir="ltr"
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
                          aria-label={t("plusOne")}
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      <input
                        type="number"
                        dir="ltr"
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

                    <td className="px-4 py-3 text-end font-extrabold text-[#0B1528] whitespace-nowrap" dir="ltr">
                      {formatLocalizedPriceDA(
                        product.stockQuantity * product.priceDA,
                        adminLocale
                      )}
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

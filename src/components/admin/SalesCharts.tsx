"use client";

import React, { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { BarChart3, PieChart } from "lucide-react";
import { useAdminI18n } from "@/lib/admin/AdminI18nContext";
import { formatLocalizedPriceDA } from "@/lib/i18n/localize";
import type { AdminOrder } from "@/lib/admin/types";

interface SalesChartsProps {
  orders: AdminOrder[];
}

export function SalesCharts({ orders }: SalesChartsProps) {
  const { adminLocale } = useAdminI18n();
  const t = useTranslations("Admin.charts");
  const tBadges = useTranslations("Admin.badges");
  const [period, setPeriod] = useState<"7j" | "30j">("7j");
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const dateLocale =
    adminLocale === "ar" ? "ar-DZ" : adminLocale === "en" ? "en-GB" : "fr-FR";

  const activeOrders = useMemo(
    () => orders.filter((o) => o.status !== "annulee"),
    [orders]
  );

  // Série temporelle basée sur les commandes réelles/démo groupées par jour
  const series = useMemo(() => {
    const daysCount = period === "7j" ? 7 : 12;
    const latestOrderMs = activeOrders.reduce((maxMs, o) => {
      const ts = new Date(o.createdAtISO).getTime();
      return Number.isFinite(ts) && ts > maxMs ? ts : maxMs;
    }, 0);
    const nowMs = Date.now();
    const referenceDate = new Date(Math.max(nowMs, latestOrderMs || 0));
    const buckets: { label: string; revenueDA: number; count: number }[] = [];

    for (let i = daysCount - 1; i >= 0; i--) {
      const d = new Date(referenceDate);
      d.setDate(d.getDate() - i);
      const isoPrefix = d.toISOString().slice(0, 10);
      const dayOrders = activeOrders.filter((o) => o.createdAtISO.startsWith(isoPrefix));
      const revenueDA = dayOrders.reduce((s, o) => s + o.totalDA, 0);
      buckets.push({
        label: d.toLocaleDateString(dateLocale, { day: "2-digit", month: "short" }),
        revenueDA,
        count: dayOrders.length,
      });
    }
    return buckets;
  }, [activeOrders, period, dateLocale]);

  const maxRevenue = useMemo(
    () => Math.max(100000, ...series.map((b) => b.revenueDA)),
    [series]
  );

  const formulaBreakdown = useMemo(() => {
    const counts: Record<1 | 2 | 3, { count: number; totalDA: number }> = {
      1: { count: 0, totalDA: 0 },
      2: { count: 0, totalDA: 0 },
      3: { count: 0, totalDA: 0 },
    };
    for (const o of activeOrders) {
      counts[o.formula].count += 1;
      counts[o.formula].totalDA += o.totalDA;
    }
    const grandTotal = activeOrders.reduce((s, o) => s + o.totalDA, 0) || 1;
    return ([1, 2, 3] as const).map((f) => ({
      formula: f,
      label: tBadges(f === 1 ? "f1Short" : f === 2 ? "f2Short" : "f3Short"),
      count: counts[f].count,
      totalDA: counts[f].totalDA,
      percent: Math.round((counts[f].totalDA / grandTotal) * 100),
      barColor:
        f === 1 ? "bg-[#0B1528]" : f === 2 ? "bg-emerald-500" : "bg-teal-500",
    }));
  }, [activeOrders, tBadges]);

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
      {/* Graphique barres interactif CA */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs xl:col-span-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <BarChart3 className="h-4.5 w-4.5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-[#0B1528]">
                {t("salesTrendTitle")}
              </h3>
              <p className="text-xs text-slate-500">
                {t("salesTrendSub")}
              </p>
            </div>
          </div>

          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setPeriod("7j")}
              className={`rounded-lg px-3 py-1 transition-colors cursor-pointer ${
                period === "7j"
                  ? "bg-white text-[#0B1528] shadow-2xs"
                  : "text-slate-500 hover:text-[#0B1528]"
              }`}
            >
              {t("days7")}
            </button>
            <button
              type="button"
              onClick={() => setPeriod("30j")}
              className={`rounded-lg px-3 py-1 transition-colors cursor-pointer ${
                period === "30j"
                  ? "bg-white text-[#0B1528] shadow-2xs"
                  : "text-slate-500 hover:text-[#0B1528]"
              }`}
            >
              {t("days12")}
            </button>
          </div>
        </div>

        <div className="mt-6">
          <div className="relative flex h-56 items-end gap-2 sm:gap-3 border-b border-slate-200 pb-2 pt-8">
            {series.map((bucket, idx) => {
              const heightPct = bucket.revenueDA
                ? Math.max(10, Math.round((bucket.revenueDA / maxRevenue) * 100))
                : 3;
              const isHovered = hoveredIdx === idx;
              return (
                <div
                  key={bucket.label}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className="relative flex flex-1 flex-col items-center justify-end h-full group cursor-pointer"
                >
                  {isHovered && (
                    <div className="absolute -top-2 z-10 -translate-y-full whitespace-nowrap rounded-xl bg-[#0B1528] px-3 py-1.5 text-[11px] font-semibold text-white shadow-lg">
                      <div>{bucket.label}</div>
                      <div className="font-extrabold text-emerald-400" dir="ltr">
                        {formatLocalizedPriceDA(bucket.revenueDA, adminLocale)}
                      </div>
                      <div className="text-[10px] text-slate-300">
                        {t("ordersCount", { count: bucket.count })}
                      </div>
                    </div>
                  )}

                  <div
                    style={{ height: `${heightPct}%` }}
                    className={`w-full max-w-10 rounded-t-xl transition-all duration-300 ${
                      bucket.revenueDA > 0
                        ? isHovered
                          ? "bg-emerald-500 shadow-md shadow-emerald-500/20"
                          : "bg-gradient-to-t from-[#0B1528] to-emerald-600"
                        : "bg-slate-100"
                    }`}
                  />
                </div>
              );
            })}
          </div>

          <div className="mt-2 flex items-center justify-between gap-2 text-[10px] font-semibold text-slate-500">
            {series.map((bucket) => (
              <div key={bucket.label} className="flex-1 truncate text-center">
                {bucket.label}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Répartition par formule */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs xl:col-span-4 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-[#0B1528]">
              <PieChart className="h-4.5 w-4.5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-[#0B1528]">
                {t("formulaTitle")}
              </h3>
              <p className="text-xs text-slate-500">{t("formulaSub")}</p>
            </div>
          </div>

          <div className="mt-5 space-y-4">
            {formulaBreakdown.map((item) => (
              <div key={item.formula} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#0B1528]">{item.label}</span>
                  <span className="font-semibold text-slate-500">
                    {t("cmdShort", { count: item.count })} • {item.percent}%
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    style={{ width: `${item.percent}%` }}
                    className={`h-full rounded-full transition-all duration-500 ${item.barColor}`}
                  />
                </div>
                <div className="text-end text-[11px] font-bold text-slate-600" dir="ltr">
                  {formatLocalizedPriceDA(item.totalDA, adminLocale)}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-5 rounded-xl border border-slate-200/80 bg-slate-50 p-3 text-xs text-slate-600">
          {t("cancelledExcluded")}
        </div>
      </div>
    </div>
  );
}

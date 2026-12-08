"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import {
  AlertTriangle,
  ArrowRight,
  Banknote,
  Clock,
  Eye,
  Package,
  ShieldCheck,
  ShoppingBag,
  UserCheck,
  Users,
} from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { StatCard } from "@/components/admin/StatCard";
import { SalesCharts } from "@/components/admin/SalesCharts";
import { FormulaBadge, OrderStatusBadge, PaymentStatusBadge } from "@/components/admin/StatusBadge";
import { OrderDetailDrawer } from "@/components/admin/OrderDetailDrawer";
import { resolveProductWarranty } from "@/data/warranty";
import { useAdmin } from "@/lib/admin/AdminContext";
import { useAdminI18n } from "@/lib/admin/AdminI18nContext";
import { getStockLevel } from "@/lib/admin/utils";
import {
  formatLocalizedDate,
  formatLocalizedPriceDA,
  localizeProduct,
  localizeWilaya,
} from "@/lib/i18n/localize";
import type { AdminOrder } from "@/lib/admin/types";

export default function AdminOverviewPage() {
  const { orders, products, customers, promotions } = useAdmin();
  const { adminLocale } = useAdminI18n();
  const t = useTranslations("Admin.overview");
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);

  const metrics = useMemo(() => {
    const activeOrders = orders.filter((o) => o.status !== "annulee");
    const revenueDA = activeOrders.reduce((s, o) => s + o.totalDA, 0);
    const collectedDA = activeOrders.reduce((s, o) => s + o.paidDA, 0);
    const remainingDA = activeOrders.reduce((s, o) => s + o.remainingDA, 0);
    const pendingCount = orders.filter((o) => o.status === "en_attente").length;
    const lowOrOutProducts = products.filter((p) => getStockLevel(p) !== "ok");
    const accountOrders = orders.filter((o) => Boolean(o.userId)).length;
    const guestOrders = Math.max(0, orders.length - accountOrders);
    const localProducts = products.filter((p) => resolveProductWarranty(p).isLocal).length;
    const importedProducts = Math.max(0, products.length - localProducts);

    return {
      revenueDA,
      collectedDA,
      remainingDA,
      totalOrders: orders.length,
      pendingCount,
      accountOrders,
      guestOrders,
      totalCustomers: customers.length,
      totalProducts: products.length,
      localProducts,
      importedProducts,
      activePromos: promotions.filter((p) => p.active).length,
      lowOrOutProducts,
    };
  }, [orders, products, customers, promotions]);

  const topWilayas = useMemo(() => {
    const map = new Map<string, { count: number; totalDA: number }>();
    for (const o of orders) {
      if (o.status === "annulee") continue;
      const cur = map.get(o.customer.wilaya) ?? { count: 0, totalDA: 0 };
      map.set(o.customer.wilaya, {
        count: cur.count + 1,
        totalDA: cur.totalDA + o.totalDA,
      });
    }
    return Array.from(map.entries())
      .map(([wilaya, data]) => ({ wilaya, ...data }))
      .sort((a, b) => b.totalDA - a.totalDA)
      .slice(0, 5);
  }, [orders]);

  const recentOrders = useMemo(() => orders.slice(0, 6), [orders]);

  const activeOrderModal = useMemo(
    () => orders.find((o) => o.id === selectedOrder?.id) ?? null,
    [orders, selectedOrder]
  );

  return (
    <AdminShell
      title={t("title")}
      subtitle={t("subtitle")}
      actions={
        <>
          <Link
            href="/admin/commandes"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-[#0B1528] hover:bg-slate-50"
          >
            <ShoppingBag className="h-3.5 w-3.5 text-emerald-600" />
            {t("manageOrders")}
          </Link>
          <Link
            href="/admin/produits"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-700"
          >
            <Package className="h-3.5 w-3.5" />
            {t("productCatalog")}
          </Link>
        </>
      }
    >
      {/* Bandeau info démo */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200/80 bg-emerald-50/70 px-4 py-3 text-xs">
        <div className="flex items-center gap-2.5 text-emerald-950">
          <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-extrabold uppercase text-white">
            {t("infoTag")}
          </span>
          <span>{t("infoBanner")}</span>
        </div>
        <span className="font-bold text-emerald-800">
          {t("collectedRemaining", {
            collected: formatLocalizedPriceDA(metrics.collectedDA, adminLocale),
            remaining: formatLocalizedPriceDA(metrics.remainingDA, adminLocale),
          })}
        </span>
      </div>

      {/* KPIs principaux */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title={t("kpiRevenue")}
          value={formatLocalizedPriceDA(metrics.revenueDA, adminLocale)}
          trend="+14.2%"
          trendDirection="up"
          subtitle={t("kpiRevenueSub")}
          icon={Banknote}
          accent="emerald"
        />
        <StatCard
          title={t("kpiOrders")}
          value={String(metrics.totalOrders)}
          trend={t("kpiPendingTrend", { count: metrics.pendingCount })}
          trendDirection={metrics.pendingCount > 0 ? "neutral" : "up"}
          subtitle={t("kpiOrdersSub")}
          icon={ShoppingBag}
          accent="amber"
        />
        <StatCard
          title={t("kpiCustomers")}
          value={String(metrics.totalCustomers)}
          trend={t("kpiCustomersTrend")}
          trendDirection="up"
          subtitle={t("kpiCustomersSub")}
          icon={Users}
          accent="sky"
        />
        <StatCard
          title={t("kpiProducts")}
          value={String(metrics.totalProducts)}
          trend={t("kpiProductsTrend", { count: metrics.lowOrOutProducts.length })}
          trendDirection={metrics.lowOrOutProducts.length > 0 ? "down" : "up"}
          subtitle={t("kpiProductsSub", { count: metrics.activePromos })}
          icon={Package}
          accent="navy"
        />
      </div>

      {/* Graphiques interactifs */}
      <div className="mt-6">
        <SalesCharts orders={orders} />
      </div>

      {/* Dernières commandes + Top Wilayas / Alertes */}
      <div className="mt-6 grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Dernières commandes */}
        <div className="rounded-2xl border border-slate-200/80 bg-white shadow-2xs xl:col-span-8 overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="text-sm font-extrabold text-[#0B1528]">
                {t("recentOrders")}
              </h2>
              <p className="text-xs text-slate-500">
                {t("recentOrdersSub")}
              </p>
            </div>
            <Link
              href="/admin/commandes"
              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 hover:text-emerald-700"
            >
              {t("viewAll")} <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">{t("colRef")}</th>
                  <th className="px-4 py-3">{t("colCustomerWilaya")}</th>
                  <th className="px-4 py-3">{t("colFormula")}</th>
                  <th className="px-4 py-3">{t("colAmount")}</th>
                  <th className="px-4 py-3">{t("colStatus")}</th>
                  <th className="px-4 py-3 text-end">{t("colAction")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentOrders.map((order) => (
                  <tr
                    key={order.id}
                    onClick={() => setSelectedOrder(order)}
                    className="transition-colors hover:bg-slate-50/90 cursor-pointer"
                  >
                    <td className="px-4 py-3 font-extrabold text-[#0B1528] whitespace-nowrap">
                      <div dir="ltr">{order.reference}</div>
                      <div className="text-[10px] font-normal text-slate-400">
                        {formatLocalizedDate(order.createdAtISO, adminLocale)}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-[#0B1528]">
                        {order.customer.fullName}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {localizeWilaya(order.customer.wilaya, adminLocale)} •{" "}
                        <span dir="ltr">{order.customer.phone}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <FormulaBadge formula={order.formula} />
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="font-extrabold text-[#0B1528]" dir="ltr">
                        {formatLocalizedPriceDA(order.totalDA, adminLocale)}
                      </div>
                      <div className="mt-0.5">
                        <PaymentStatusBadge status={order.paymentStatus} />
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td className="px-4 py-3 text-end">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedOrder(order);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-bold text-[#0B1528] hover:bg-slate-100 cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        {t("details")}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Colonne droite : Alertes Stock & Top Wilayas */}
        <div className="space-y-5 xl:col-span-4">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs space-y-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4.5 w-4.5 text-emerald-600" />
              <h3 className="text-sm font-extrabold text-[#0B1528]">
                {t("storeSyncTitle")}
              </h3>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between rounded-xl border border-emerald-200/70 bg-emerald-50/70 px-3 py-2 font-semibold text-emerald-900">
                <span>{t("localCatalogCount", { count: metrics.localProducts })}</span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-amber-200/70 bg-amber-50/70 px-3 py-2 font-semibold text-amber-900">
                <span>{t("importedCatalogCount", { count: metrics.importedProducts })}</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-semibold text-[#0B1528]">
                <UserCheck className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>
                  {t("accountOrdersCount", {
                    accounts: metrics.accountOrders,
                    guests: metrics.guestOrders,
                  })}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-[#0B1528]">
                {t("stockAlerts")}
              </h3>
              <Link
                href="/admin/stocks"
                className="text-xs font-bold text-emerald-600 hover:underline"
              >
                {t("manage")}
              </Link>
            </div>

            <div className="mt-4 space-y-2.5">
              {metrics.lowOrOutProducts.length === 0 ? (
                <p className="text-xs text-slate-500">{t("allStocked")}</p>
              ) : (
                metrics.lowOrOutProducts.slice(0, 4).map((p) => {
                  const isOut = p.stockQuantity <= 0;
                  const localized = localizeProduct(p, adminLocale);
                  return (
                    <div
                      key={p.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50 p-2.5 text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <AlertTriangle
                          className={`h-4 w-4 shrink-0 ${
                            isOut ? "text-rose-500" : "text-amber-500"
                          }`}
                        />
                        <span className="truncate font-semibold text-[#0B1528]">
                          {localized.name}
                        </span>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                          isOut
                            ? "bg-rose-100 text-rose-700"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {isOut
                          ? t("outOfStock")
                          : t("remainingUnits", { count: p.stockQuantity })}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
            <div className="flex items-center gap-2">
              <Clock className="h-4.5 w-4.5 text-emerald-600" />
              <h3 className="text-sm font-extrabold text-[#0B1528]">
                {t("topWilayas")}
              </h3>
            </div>
            <div className="mt-4 space-y-3">
              {topWilayas.map((w) => (
                <div key={w.wilaya} className="flex items-center justify-between text-xs">
                  <div>
                    <p className="font-bold text-[#0B1528]">
                      {localizeWilaya(w.wilaya, adminLocale)}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {t("ordersCount", { count: w.count })}
                    </p>
                  </div>
                  <span className="font-extrabold text-emerald-700" dir="ltr">
                    {formatLocalizedPriceDA(w.totalDA, adminLocale)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <OrderDetailDrawer
        order={activeOrderModal}
        onClose={() => setSelectedOrder(null)}
      />
    </AdminShell>
  );
}

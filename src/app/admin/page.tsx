"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Banknote,
  Boxes,
  Clock,
  Eye,
  Package,
  ShoppingBag,
  Users,
} from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { StatCard } from "@/components/admin/StatCard";
import { SalesCharts } from "@/components/admin/SalesCharts";
import { FormulaBadge, OrderStatusBadge, PaymentStatusBadge } from "@/components/admin/StatusBadge";
import { OrderDetailDrawer } from "@/components/admin/OrderDetailDrawer";
import { useAdmin } from "@/lib/admin/AdminContext";
import { formatDA, formatDateFR, getStockLevel } from "@/lib/admin/utils";
import type { AdminOrder } from "@/lib/admin/types";

export default function AdminOverviewPage() {
  const { orders, products, customers, promotions } = useAdmin();
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);

  const metrics = useMemo(() => {
    const activeOrders = orders.filter((o) => o.status !== "annulee");
    const revenueDA = activeOrders.reduce((s, o) => s + o.totalDA, 0);
    const collectedDA = activeOrders.reduce((s, o) => s + o.paidDA, 0);
    const remainingDA = activeOrders.reduce((s, o) => s + o.remainingDA, 0);
    const pendingCount = orders.filter((o) => o.status === "en_attente").length;
    const lowOrOutProducts = products.filter((p) => getStockLevel(p) !== "ok");

    return {
      revenueDA,
      collectedDA,
      remainingDA,
      totalOrders: orders.length,
      pendingCount,
      totalCustomers: customers.length,
      totalProducts: products.length,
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
      title="Vue d'ensemble"
      subtitle="Pilotage en temps réel d'Électroménager Monde — Chiffre d'affaires, commandes, clients et stocks."
      actions={
        <>
          <Link
            href="/admin/commandes"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-[#0B1528] hover:bg-slate-50"
          >
            <ShoppingBag className="h-3.5 w-3.5 text-emerald-600" />
            Gérer les commandes
          </Link>
          <Link
            href="/admin/produits"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-700"
          >
            <Package className="h-3.5 w-3.5" />
            Catalogue produits
          </Link>
        </>
      }
    >
      {/* Bandeau info démo */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200/80 bg-emerald-50/70 px-4 py-3 text-xs">
        <div className="flex items-center gap-2.5 text-emerald-950">
          <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-extrabold uppercase text-white">
            Info
          </span>
          <span>
            Le catalogue affiché provient des données réelles du site. Les commandes marquées{" "}
            <strong>DÉMO</strong> sont des exemples de démonstration ; toute commande passée sur
            la boutique est automatiquement enregistrée ici.
          </span>
        </div>
        <span className="font-bold text-emerald-800">
          Encaissé : {formatDA(metrics.collectedDA)} • À percevoir :{" "}
          {formatDA(metrics.remainingDA)}
        </span>
      </div>

      {/* KPIs principaux */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Chiffre d'affaires"
          value={formatDA(metrics.revenueDA)}
          trend="+14.2%"
          trendDirection="up"
          subtitle="commandes actives"
          icon={Banknote}
          accent="emerald"
        />
        <StatCard
          title="Commandes totales"
          value={String(metrics.totalOrders)}
          trend={`${metrics.pendingCount} en attente`}
          trendDirection={metrics.pendingCount > 0 ? "neutral" : "up"}
          subtitle="3 formules actives"
          icon={ShoppingBag}
          accent="amber"
        />
        <StatCard
          title="Clients enregistrés"
          value={String(metrics.totalCustomers)}
          trend="58 wilayas"
          trendDirection="up"
          subtitle="base locale"
          icon={Users}
          accent="sky"
        />
        <StatCard
          title="Produits au catalogue"
          value={String(metrics.totalProducts)}
          trend={`${metrics.lowOrOutProducts.length} alerte(s) stock`}
          trendDirection={metrics.lowOrOutProducts.length > 0 ? "down" : "up"}
          subtitle={`${metrics.activePromos} promos actives`}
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
                Dernières commandes
              </h2>
              <p className="text-xs text-slate-500">
                Cliquez sur une ligne pour consulter le détail, imprimer la facture ou contacter sur WhatsApp
              </p>
            </div>
            <Link
              href="/admin/commandes"
              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 hover:text-emerald-700"
            >
              Tout voir <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Réf.</th>
                  <th className="px-4 py-3">Client / Wilaya</th>
                  <th className="px-4 py-3">Formule</th>
                  <th className="px-4 py-3">Montant</th>
                  <th className="px-4 py-3">Statut</th>
                  <th className="px-4 py-3 text-right">Action</th>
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
                      <div>{order.reference}</div>
                      <div className="text-[10px] font-normal text-slate-400">
                        {formatDateFR(order.createdAtISO)}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-[#0B1528] flex items-center gap-1.5">
                        {order.customer.fullName}
                        {order.isDemo && (
                          <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[9px] font-extrabold text-amber-800">
                            DÉMO
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {order.customer.wilaya} • {order.customer.phone}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <FormulaBadge formula={order.formula} />
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="font-extrabold text-[#0B1528]">
                        {formatDA(order.totalDA)}
                      </div>
                      <div className="mt-0.5">
                        <PaymentStatusBadge status={order.paymentStatus} />
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedOrder(order);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-bold text-[#0B1528] hover:bg-slate-100 cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Détails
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
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Boxes className="h-4.5 w-4.5 text-rose-500" />
                <h3 className="text-sm font-extrabold text-[#0B1528]">
                  Alertes de stock
                </h3>
              </div>
              <Link
                href="/admin/stocks"
                className="text-xs font-bold text-emerald-600 hover:underline"
              >
                Gérer
              </Link>
            </div>

            <div className="mt-4 space-y-2.5">
              {metrics.lowOrOutProducts.length === 0 ? (
                <p className="text-xs text-slate-500">Tous les produits sont bien approvisionnés.</p>
              ) : (
                metrics.lowOrOutProducts.slice(0, 4).map((p) => {
                  const isOut = p.stockQuantity <= 0;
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
                          {p.name}
                        </span>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                          isOut
                            ? "bg-rose-100 text-rose-700"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {isOut ? "Rupture" : `${p.stockQuantity} restants`}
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
                Top Wilayas (Commandes)
              </h3>
            </div>
            <div className="mt-4 space-y-3">
              {topWilayas.map((w) => (
                <div key={w.wilaya} className="flex items-center justify-between text-xs">
                  <div>
                    <p className="font-bold text-[#0B1528]">{w.wilaya}</p>
                    <p className="text-[11px] text-slate-500">
                      {w.count} commande{w.count > 1 ? "s" : ""}
                    </p>
                  </div>
                  <span className="font-extrabold text-emerald-700">
                    {formatDA(w.totalDA)}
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

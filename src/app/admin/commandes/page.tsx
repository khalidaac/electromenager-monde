"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Eye,
  Filter,
  MessageCircle,
  Printer,
  RefreshCw,
  Search,
  XCircle,
} from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { OrderDetailDrawer } from "@/components/admin/OrderDetailDrawer";
import {
  FormulaBadge,
  OrderStatusBadge,
  PaymentStatusBadge,
} from "@/components/admin/StatusBadge";
import { useAdmin } from "@/lib/admin/AdminContext";
import type { AdminOrderStatus } from "@/lib/admin/types";
import {
  buildAdminWhatsAppUrl,
  formatDA,
  formatDateFR,
  ORDER_STATUS_META,
  printOrderInvoice,
} from "@/lib/admin/utils";

export default function AdminOrdersPage() {
  const {
    orders,
    settings,
    updateOrderStatus,
    syncStorefrontOrders,
  } = useAdmin();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [formulaFilter, setFormulaFilter] = useState<string>("all");
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("q");
    if (q) setSearch(q);
  }, []);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== "all" && o.status !== statusFilter) return false;
      if (formulaFilter !== "all" && String(o.formula) !== formulaFilter) return false;
      if (!q) return true;
      return (
        o.reference.toLowerCase().includes(q) ||
        o.customer.fullName.toLowerCase().includes(q) ||
        o.customer.phone.toLowerCase().includes(q) ||
        o.customer.wilaya.toLowerCase().includes(q) ||
        o.customer.commune.toLowerCase().includes(q)
      );
    });
  }, [orders, search, statusFilter, formulaFilter]);

  const selectedOrder = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) ?? null,
    [orders, selectedOrderId]
  );

  return (
    <AdminShell
      title="Gestion des commandes"
      subtitle="Consultez, confirmez, suivez et facturez les commandes des 3 formules commerciales."
      actions={
        <button
          type="button"
          onClick={() => syncStorefrontOrders()}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-[#0B1528] hover:bg-slate-50 cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5 text-emerald-600" />
          Synchroniser boutique
        </button>
      }
    >
      {/* Filtres */}
      <div className="mb-5 grid grid-cols-1 gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs md:grid-cols-12">
        <div className="relative md:col-span-6">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Référence, client, téléphone, wilaya..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs sm:text-sm text-[#0B1528] focus:border-emerald-600 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="md:col-span-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0B1528] focus:border-emerald-600 focus:outline-none"
          >
            <option value="all">Tous les statuts</option>
            {(Object.keys(ORDER_STATUS_META) as AdminOrderStatus[]).map((st) => (
              <option key={st} value={st}>
                {ORDER_STATUS_META[st].label}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <select
            value={formulaFilter}
            onChange={(e) => setFormulaFilter(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0B1528] focus:border-emerald-600 focus:outline-none"
          >
            <option value="all">Toutes les formules (1, 2 &amp; 3)</option>
            <option value="1">Formule 1 — Cash / BaridiMob</option>
            <option value="2">Formule 2 — Avec Avance</option>
            <option value="3">Formule 3 — Facilité 3 mois</option>
          </select>
        </div>
      </div>

      {/* Tableau commandes */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <Filter className="h-3.5 w-3.5 text-emerald-600" />
            {filteredOrders.length} commande{filteredOrders.length > 1 ? "s" : ""} affichée
            {filteredOrders.length > 1 ? "s" : ""}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Commande</th>
                <th className="px-4 py-3">Client &amp; Wilaya</th>
                <th className="px-4 py-3">Produits</th>
                <th className="px-4 py-3">Formule</th>
                <th className="px-4 py-3">Payé / Reste</th>
                <th className="px-4 py-3">Statut</th>
                <th className="px-4 py-3 text-right">Actions rapides</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-sm text-slate-500">
                    Aucune commande ne correspond à vos critères.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr
                    key={order.id}
                    onClick={() => setSelectedOrderId(order.id)}
                    className="transition-colors hover:bg-slate-50/90 cursor-pointer"
                  >
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <div className="flex items-center gap-1.5 font-extrabold text-[#0B1528]">
                        <span>{order.reference}</span>
                        {order.isDemo && (
                          <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[9px] font-extrabold text-amber-800">
                            DÉMO
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {formatDateFR(order.createdAtISO, true)}
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="font-bold text-[#0B1528]">
                        {order.customer.fullName}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {order.customer.phone} • {order.customer.wilaya}
                      </div>
                    </td>

                    <td className="px-4 py-3.5 max-w-xs">
                      <div className="truncate font-semibold text-[#0B1528]">
                        {order.items[0]?.product.name}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {order.items.reduce((s, i) => s + i.quantity, 0)} article(s)
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      <FormulaBadge formula={order.formula} />
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <div className="font-extrabold text-[#0B1528]">
                        {formatDA(order.totalDA)}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Payé :{" "}
                        <strong className="text-emerald-700">
                          {formatDA(order.paidDA)}
                        </strong>{" "}
                        • Reste :{" "}
                        <strong className="text-rose-600">
                          {formatDA(order.remainingDA)}
                        </strong>
                      </div>
                      <div className="mt-1">
                        <PaymentStatusBadge status={order.paymentStatus} />
                      </div>
                    </td>

                    <td
                      className="px-4 py-3.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="space-y-1.5">
                        <OrderStatusBadge status={order.status} />
                        <select
                          aria-label={`Statut de ${order.reference}`}
                          value={order.status}
                          onChange={(e) =>
                            updateOrderStatus(
                              order.id,
                              e.target.value as AdminOrderStatus
                            )
                          }
                          className="block rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-[#0B1528] focus:border-emerald-600 focus:outline-none"
                        >
                          {(Object.keys(ORDER_STATUS_META) as AdminOrderStatus[]).map(
                            (st) => (
                              <option key={st} value={st}>
                                {ORDER_STATUS_META[st].label}
                              </option>
                            )
                          )}
                        </select>
                      </div>
                    </td>

                    <td
                      className="px-4 py-3.5 text-right whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center gap-1">
                        {order.status === "en_attente" && (
                          <button
                            type="button"
                            title="Confirmer"
                            onClick={() => updateOrderStatus(order.id, "confirmee")}
                            className="rounded-lg bg-emerald-50 p-1.5 text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                          </button>
                        )}
                        {order.status !== "annulee" && (
                          <button
                            type="button"
                            title="Annuler"
                            onClick={() => updateOrderStatus(order.id, "annulee")}
                            className="rounded-lg bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100 cursor-pointer"
                          >
                            <XCircle className="h-4 w-4" />
                          </button>
                        )}
                        <a
                          href={buildAdminWhatsAppUrl(order)}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Contacter sur WhatsApp"
                          className="rounded-lg bg-emerald-500/15 p-1.5 text-emerald-700 hover:bg-emerald-500/25"
                        >
                          <MessageCircle className="h-4 w-4" />
                        </a>
                        <button
                          type="button"
                          title="Imprimer facture"
                          onClick={() => printOrderInvoice(order, settings)}
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 cursor-pointer"
                        >
                          <Printer className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          title="Voir détails"
                          onClick={() => setSelectedOrderId(order.id)}
                          className="rounded-lg border border-slate-200 p-1.5 text-[#0B1528] hover:bg-slate-100 cursor-pointer"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <OrderDetailDrawer
        order={selectedOrder}
        onClose={() => setSelectedOrderId(null)}
      />
    </AdminShell>
  );
}

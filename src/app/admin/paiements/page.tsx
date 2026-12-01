"use client";

import React, { useMemo, useState } from "react";
import {
  Banknote,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  Eye,
  Landmark,
  Wallet,
} from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { StatCard } from "@/components/admin/StatCard";
import { FormulaBadge, PaymentStatusBadge } from "@/components/admin/StatusBadge";
import { OrderDetailDrawer } from "@/components/admin/OrderDetailDrawer";
import { useAdmin } from "@/lib/admin/AdminContext";
import { formatDA, formatDateFR } from "@/lib/admin/utils";
import { formatEUR, formatPriceEURFromDA, getPaymentMethodLabel } from "@/data/currency";

export default function AdminPaymentsPage() {
  const { orders, settings, updateOrderPayment } = useAdmin();

  const [formulaFilter, setFormulaFilter] = useState<"all" | "1" | "2" | "3">("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const summary = useMemo(() => {
    const valid = orders.filter((o) => o.status !== "annulee");
    const totalVolume = valid.reduce((s, o) => s + o.totalDA, 0);
    const totalPaid = valid.reduce((s, o) => s + o.paidDA, 0);
    const totalRemaining = valid.reduce((s, o) => s + o.remainingDA, 0);
    const baridimobOrders = valid.filter(
      (o) =>
        o.cashPaymentMethod === "baridimob" ||
        o.formula === 2 ||
        Boolean(o.baridimobRef || o.baridimobPayer)
    );
    const faciliteOrders = valid.filter((o) => o.formula === 3);

    return {
      totalVolume,
      totalPaid,
      totalRemaining,
      baridimobCount: baridimobOrders.length,
      faciliteRemaining: faciliteOrders.reduce((s, o) => s + o.remainingDA, 0),
    };
  }, [orders]);

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      if (formulaFilter !== "all" && String(o.formula) !== formulaFilter) return false;
      if (statusFilter !== "all" && o.paymentStatus !== statusFilter) return false;
      return true;
    });
  }, [orders, formulaFilter, statusFilter]);

  const selectedOrder = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) ?? null,
    [orders, selectedOrderId]
  );

  return (
    <AdminShell
      title="Suivi des paiements"
      subtitle="Cash à la livraison, virements BaridiMob, avances encaissées et échéanciers Facilité 3 mois."
    >
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Montant total encaissé"
          value={formatDA(summary.totalPaid)}
          subtitle={`sur ${formatDA(summary.totalVolume)}`}
          icon={Banknote}
          accent="emerald"
        />
        <StatCard
          title="Solde restant à percevoir"
          value={formatDA(summary.totalRemaining)}
          subtitle="livraisons + facilités"
          icon={Wallet}
          accent="amber"
        />
        <StatCard
          title="Opérations BaridiMob"
          value={String(summary.baridimobCount)}
          subtitle={`RIP : ${settings.baridimobRip}`}
          icon={Landmark}
          accent="sky"
        />
        <StatCard
          title="Encours Facilité 3 mois"
          value={formatDA(summary.faciliteRemaining)}
          subtitle="0 % intérêt"
          icon={CalendarClock}
          accent="navy"
        />
      </div>

      {/* Filtres */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { key: "all", label: "Toutes formules" },
              { key: "1", label: "Formule 1 — Cash / BaridiMob" },
              { key: "2", label: "Formule 2 — Avance" },
              { key: "3", label: "Formule 3 — Facilité 3 mois" },
            ] as const
          ).map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setFormulaFilter(f.key)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer ${
                formulaFilter === f.key
                  ? "bg-[#0B1528] text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0B1528]"
        >
          <option value="all">Tous statuts paiement</option>
          <option value="en_attente">En attente</option>
          <option value="partiel">Partiel (Avance)</option>
          <option value="paye">Payé intégralement</option>
          <option value="rembourse">Remboursé</option>
        </select>
      </div>

      {/* Tableau paiements */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Réf. / Date</th>
                <th className="px-4 py-3">Client</th>
                <th className="px-4 py-3">Formule &amp; Canal</th>
                <th className="px-4 py-3">Réf. BaridiMob / RIP</th>
                <th className="px-4 py-3">Total / Payé / Reste</th>
                <th className="px-4 py-3">Statut</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((order) => {
                const channelLabel =
                  order.formula === 1
                    ? getPaymentMethodLabel(order.cashPaymentMethod ?? "cod")
                    : order.formula === 2
                      ? `Avance ${getPaymentMethodLabel(order.advancePaymentMethod ?? "baridimob")} + Solde (${getPaymentMethodLabel(order.balanceMethod ?? "cod_cash")})`
                      : `3 mensualités (${order.installmentPaidMonths ?? 0}/3)${order.currency === "EUR" ? " • EUR" : ""}`;

                return (
                  <tr key={order.id} className="hover:bg-slate-50/80">
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <div className="font-extrabold text-[#0B1528]">
                        {order.reference}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {formatDateFR(order.createdAtISO)}
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="font-bold text-[#0B1528]">
                        {order.customer.fullName}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {order.customer.phone}
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      <FormulaBadge formula={order.formula} />
                      <div className="mt-1 text-[11px] text-slate-600">{channelLabel}</div>
                    </td>

                    <td className="px-4 py-3.5 font-mono text-[11px]">
                      {order.baridimobPayer ? (
                        <div>
                          <div className="font-bold text-[#0B1528]">
                            {order.baridimobPayer.senderRip}
                          </div>
                          <div className="text-slate-500">
                            {order.baridimobPayer.transactionRef || "Sans réf."}
                          </div>
                        </div>
                      ) : order.edahabiaPayer ? (
                        <div>
                          <div className="font-bold text-amber-700">
                            Edahabia •••• {order.edahabiaPayer.cardLast4}
                          </div>
                          <div className="text-slate-500">
                            {order.edahabiaPayer.holderName}
                          </div>
                        </div>
                      ) : order.internationalPayer ? (
                        <div>
                          <div className="font-bold text-sky-700">
                            {order.internationalPayer.method.toUpperCase()} •{" "}
                            {order.currency === "EUR"
                              ? order.totalEUR !== undefined
                                ? formatEUR(order.totalEUR)
                                : formatPriceEURFromDA(order.totalDA)
                              : ""}
                          </div>
                          <div className="font-sans text-slate-500">
                            {order.internationalPayer.email}
                          </div>
                        </div>
                      ) : order.baridimobRef ? (
                        <span className="font-bold text-[#0B1528]">
                          {order.baridimobRef}
                        </span>
                      ) : (
                        <span className="font-sans text-slate-400">—</span>
                      )}
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <div className="font-extrabold text-[#0B1528]">
                        Total : {formatDA(order.totalDA)}
                      </div>
                      <div className="text-[11px]">
                        <span className="font-bold text-emerald-700">
                          Payé : {formatDA(order.paidDA)}
                        </span>{" "}
                        •{" "}
                        <span className="font-bold text-rose-600">
                          Reste : {formatDA(order.remainingDA)}
                        </span>
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      <PaymentStatusBadge status={order.paymentStatus} />
                    </td>

                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        {order.paymentStatus !== "paye" && order.status !== "annulee" && (
                          <button
                            type="button"
                            onClick={() =>
                              updateOrderPayment(
                                order.id,
                                order.totalDA,
                                "paye",
                                order.formula === 3 ? 3 : undefined
                              )
                            }
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Solder
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setSelectedOrderId(order.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-bold text-[#0B1528] hover:bg-slate-100 cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Détail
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

      {/* Info architecture Supabase */}
      <div className="mt-5 flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-xs text-slate-600">
        <CreditCard className="mt-0.5 h-4.5 w-4.5 shrink-0 text-emerald-600" />
        <div>
          <strong className="text-[#0B1528]">Compte officiel BaridiMob configuré :</strong>{" "}
          {settings.baridimobHolder} • RIP{" "}
          <code className="font-mono font-bold text-[#0B1528]">
            {settings.baridimobRip}
          </code>{" "}
          (Clé {settings.baridimobCle}). Modifiable dans l&apos;onglet Paramètres.
        </div>
      </div>

      <OrderDetailDrawer
        order={selectedOrder}
        onClose={() => setSelectedOrderId(null)}
      />
    </AdminShell>
  );
}

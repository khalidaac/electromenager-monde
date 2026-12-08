"use client";

import React, { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import {
  Banknote,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  Eye,
  Globe,
  Landmark,
  Wallet,
} from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { StatCard } from "@/components/admin/StatCard";
import { FormulaBadge, PaymentStatusBadge } from "@/components/admin/StatusBadge";
import { OrderDetailDrawer } from "@/components/admin/OrderDetailDrawer";
import { useAdmin } from "@/lib/admin/AdminContext";
import { useAdminI18n } from "@/lib/admin/AdminI18nContext";
import { convertDAToEUR, formatPriceEURFromDA } from "@/data/currency";
import {
  formatLocalizedDate,
  formatLocalizedEUR,
  formatLocalizedPriceDA,
  getLocalizedPaymentMethodLabel,
} from "@/lib/i18n/localize";

export default function AdminPaymentsPage() {
  const { orders, settings, updateOrderPayment } = useAdmin();
  const { adminLocale } = useAdminI18n();
  const t = useTranslations("Admin.paymentsPage");
  const tDrawer = useTranslations("Admin.drawer");
  const tCommon = useTranslations("Admin.common");

  const [formulaFilter, setFormulaFilter] = useState<"all" | "1" | "2" | "3">("all");
  const [channelFilter, setChannelFilter] = useState<
    "all" | "visa" | "paypal" | "edahabia" | "baridimob" | "cod"
  >("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const summary = useMemo(() => {
    const valid = orders.filter((o) => o.status !== "annulee");
    const totalVolume = valid.reduce((s, o) => s + o.totalDA, 0);
    const totalPaid = valid.reduce((s, o) => s + o.paidDA, 0);
    const totalRemaining = valid.reduce((s, o) => s + o.remainingDA, 0);
    const localElectronicOrders = valid.filter(
      (o) =>
        o.cashPaymentMethod === "baridimob" ||
        o.cashPaymentMethod === "edahabia" ||
        o.advancePaymentMethod === "baridimob" ||
        o.advancePaymentMethod === "edahabia" ||
        Boolean(o.baridimobRef || o.baridimobPayer || o.edahabiaPayer)
    );
    const internationalOrders = valid.filter(
      (o) =>
        o.cashPaymentMethod === "visa" ||
        o.cashPaymentMethod === "paypal" ||
        o.advancePaymentMethod === "visa" ||
        o.advancePaymentMethod === "paypal" ||
        o.balanceMethod === "cod_visa" ||
        o.balanceMethod === "cod_paypal" ||
        o.preferredInstallmentChannel === "international_eur" ||
        o.currency === "EUR" ||
        Boolean(o.internationalPayer)
    );
    const internationalEUR = internationalOrders.reduce(
      (s, o) => s + (o.totalEUR ?? convertDAToEUR(o.totalDA)),
      0
    );
    const faciliteOrders = valid.filter((o) => o.formula === 3);

    return {
      totalVolume,
      totalPaid,
      totalRemaining,
      baridimobCount: localElectronicOrders.length,
      internationalCount: internationalOrders.length,
      internationalEUR,
      faciliteRemaining: faciliteOrders.reduce((s, o) => s + o.remainingDA, 0),
    };
  }, [orders]);

  const matchesChannel = (
    o: (typeof orders)[number],
    channel: typeof channelFilter
  ): boolean => {
    if (channel === "all") return true;
    if (channel === "visa") {
      return (
        o.cashPaymentMethod === "visa" ||
        o.advancePaymentMethod === "visa" ||
        o.balanceMethod === "cod_visa" ||
        o.internationalPayer?.method === "visa"
      );
    }
    if (channel === "paypal") {
      return (
        o.cashPaymentMethod === "paypal" ||
        o.advancePaymentMethod === "paypal" ||
        o.balanceMethod === "cod_paypal" ||
        o.internationalPayer?.method === "paypal"
      );
    }
    if (channel === "edahabia") {
      return (
        o.cashPaymentMethod === "edahabia" ||
        o.advancePaymentMethod === "edahabia" ||
        o.balanceMethod === "cod_edahabia" ||
        Boolean(o.edahabiaPayer)
      );
    }
    if (channel === "baridimob") {
      return (
        o.cashPaymentMethod === "baridimob" ||
        o.advancePaymentMethod === "baridimob" ||
        o.balanceMethod === "cod_baridimob" ||
        Boolean(o.baridimobRef || o.baridimobPayer)
      );
    }
    return o.cashPaymentMethod === "cod" || o.balanceMethod === "cod_cash";
  };

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      if (formulaFilter !== "all" && String(o.formula) !== formulaFilter) return false;
      if (!matchesChannel(o, channelFilter)) return false;
      if (statusFilter !== "all" && o.paymentStatus !== statusFilter) return false;
      return true;
    });
  }, [orders, formulaFilter, channelFilter, statusFilter]);

  const selectedOrder = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) ?? null,
    [orders, selectedOrderId]
  );

  return (
    <AdminShell title={t("title")} subtitle={t("subtitle")}>
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <StatCard
          title={t("kpiCollected")}
          value={formatLocalizedPriceDA(summary.totalPaid, adminLocale)}
          subtitle={t("outOfTotal", {
            amount: formatLocalizedPriceDA(summary.totalVolume, adminLocale),
          })}
          icon={Banknote}
          accent="emerald"
        />
        <StatCard
          title={t("kpiRemaining")}
          value={formatLocalizedPriceDA(summary.totalRemaining, adminLocale)}
          subtitle={t("deliveriesAndPlans")}
          icon={Wallet}
          accent="amber"
        />
        <StatCard
          title={t("kpiBaridimob")}
          value={String(summary.baridimobCount)}
          subtitle={t("ripSub", { rip: settings.baridimobRip })}
          icon={Landmark}
          accent="sky"
        />
        <StatCard
          title={t("kpiInternational")}
          value={String(summary.internationalCount)}
          subtitle={t("internationalSub", {
            amount: formatLocalizedEUR(summary.internationalEUR, adminLocale),
          })}
          icon={Globe}
          accent="sky"
        />
        <StatCard
          title={t("kpiFacilite")}
          value={formatLocalizedPriceDA(summary.faciliteRemaining, adminLocale)}
          subtitle={t("zeroInterest")}
          icon={CalendarClock}
          accent="navy"
        />
      </div>

      {/* Filtres */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { key: "all", label: t("tabAll") },
              { key: "1", label: t("tabF1") },
              { key: "2", label: t("tabF2") },
              { key: "3", label: t("tabF3") },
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

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={channelFilter}
            onChange={(e) =>
              setChannelFilter(e.target.value as typeof channelFilter)
            }
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0B1528]"
          >
            <option value="all">{t("allChannels")}</option>
            <option value="visa">{t("channelVisa")}</option>
            <option value="paypal">{t("channelPaypal")}</option>
            <option value="edahabia">{t("channelEdahabia")}</option>
            <option value="baridimob">{t("channelBaridimob")}</option>
            <option value="cod">{t("channelCod")}</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0B1528]"
          >
          <option value="all">{t("allPayStatuses")}</option>
          <option value="en_attente">{tDrawer("paidEnAttente")}</option>
          <option value="partiel">{tDrawer("paidPartiel")}</option>
          <option value="paye">{tDrawer("paidFull")}</option>
          <option value="rembourse">{tDrawer("paidRefunded")}</option>
        </select>
        </div>
      </div>

      {/* Tableau paiements */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
        {/* Vue Cartes Mobile */}
        <div className="divide-y divide-slate-100 md:hidden">
          {filtered.map((order) => (
            <div
              key={`${order.id}-mobile`}
              onClick={() => setSelectedOrderId(order.id)}
              className="space-y-2.5 p-4 hover:bg-slate-50/70 cursor-pointer"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-extrabold text-[#0B1528]" dir="ltr">
                    {order.reference}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {order.customer.fullName} • {formatLocalizedDate(order.createdAtISO, adminLocale)}
                  </p>
                </div>
                <PaymentStatusBadge status={order.paymentStatus} />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <FormulaBadge formula={order.formula} />
                {(order.cashPaymentMethod === "visa" ||
                  order.advancePaymentMethod === "visa" ||
                  order.internationalPayer?.method === "visa") && (
                  <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                    Visa (€)
                  </span>
                )}
                {(order.cashPaymentMethod === "paypal" ||
                  order.advancePaymentMethod === "paypal" ||
                  order.internationalPayer?.method === "paypal") && (
                  <span className="rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 text-[10px] font-bold text-sky-700">
                    PayPal (€)
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="font-extrabold text-[#0B1528]" dir="ltr">
                  {formatLocalizedPriceDA(order.totalDA, adminLocale)}
                </span>
                <span className="text-[11px] text-slate-500">
                  {tCommon("paid")} :{" "}
                  <strong className="text-emerald-700" dir="ltr">
                    {formatLocalizedPriceDA(order.paidDA, adminLocale)}
                  </strong>
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="hidden overflow-x-auto md:block">
          <table className="w-full text-start text-xs">
            <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">{t("colRefDate")}</th>
                <th className="px-4 py-3">{t("colClient")}</th>
                <th className="px-4 py-3">{t("colFormulaChannel")}</th>
                <th className="px-4 py-3">{t("colBaridiRef")}</th>
                <th className="px-4 py-3">{t("colAmounts")}</th>
                <th className="px-4 py-3">{t("colStatus")}</th>
                <th className="px-4 py-3 text-end">{t("colActions")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((order) => {
                const channelLabel =
                  order.formula === 1
                    ? getLocalizedPaymentMethodLabel(
                        order.cashPaymentMethod ?? "cod",
                        adminLocale
                      )
                    : order.formula === 2
                      ? t("advancePlusBalance", {
                          adv: getLocalizedPaymentMethodLabel(
                            order.advancePaymentMethod ?? "baridimob",
                            adminLocale
                          ),
                          bal: getLocalizedPaymentMethodLabel(
                            order.balanceMethod ?? "cod_cash",
                            adminLocale
                          ),
                        })
                      : `${t("threeInstallments", {
                          paid: order.installmentPaidMonths ?? 0,
                        })}${order.currency === "EUR" ? " • EUR" : ""}`;

                return (
                  <tr key={order.id} className="hover:bg-slate-50/80">
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <div className="font-extrabold text-[#0B1528]" dir="ltr">
                        {order.reference}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {formatLocalizedDate(order.createdAtISO, adminLocale)}
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="font-bold text-[#0B1528]">
                        {order.customer.fullName}
                      </div>
                      <div className="text-[11px] text-slate-500" dir="ltr">
                        {order.customer.phone}
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      <FormulaBadge formula={order.formula} />
                      <div className="mt-1 text-[11px] text-slate-600">{channelLabel}</div>
                    </td>

                    <td className="px-4 py-3.5 font-mono text-[11px]" dir="ltr">
                      {order.baridimobPayer ? (
                        <div>
                          <div className="font-bold text-[#0B1528]">
                            {order.baridimobPayer.senderRip}
                          </div>
                          <div className="text-slate-500">
                            {order.baridimobPayer.transactionRef || t("noRef")}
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
                            {order.internationalPayer.method === "paypal" ? "PAYPAL" : "VISA"}
                            {order.internationalPayer.cardLast4
                              ? ` •••• ${order.internationalPayer.cardLast4}`
                              : ""}
                            {order.currency === "EUR"
                              ? ` • ${
                                  order.totalEUR !== undefined
                                    ? formatLocalizedEUR(order.totalEUR, adminLocale)
                                    : formatPriceEURFromDA(order.totalDA)
                                }`
                              : ""}
                          </div>
                          <div className="font-sans text-slate-600">
                            {order.internationalPayer.holderName}
                          </div>
                          <div className="font-sans text-slate-500">
                            {order.internationalPayer.email}
                            {order.internationalPayer.transactionRef
                              ? ` • ${order.internationalPayer.transactionRef}`
                              : ""}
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
                        {tCommon("total")} :{" "}
                        <span dir="ltr">
                          {formatLocalizedPriceDA(order.totalDA, adminLocale)}
                        </span>
                      </div>
                      <div className="text-[11px]">
                        <span className="font-bold text-emerald-700">
                          {tCommon("paid")} :{" "}
                          <span dir="ltr">
                            {formatLocalizedPriceDA(order.paidDA, adminLocale)}
                          </span>
                        </span>{" "}
                        •{" "}
                        <span className="font-bold text-rose-600">
                          {tCommon("remaining")} :{" "}
                          <span dir="ltr">
                            {formatLocalizedPriceDA(order.remainingDA, adminLocale)}
                          </span>
                        </span>
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      <PaymentStatusBadge status={order.paymentStatus} />
                    </td>

                    <td className="px-4 py-3.5 text-end whitespace-nowrap">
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
                            {t("settleBtn")}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setSelectedOrderId(order.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-bold text-[#0B1528] hover:bg-slate-100 cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          {t("detailBtn")}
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
          <strong className="text-[#0B1528]">{t("baridiBannerTitle")}</strong>{" "}
          {settings.baridimobHolder} • RIP{" "}
          <code className="font-mono font-bold text-[#0B1528]" dir="ltr">
            {settings.baridimobRip}
          </code>{" "}
          {t("baridiKeyNote", { cle: settings.baridimobCle })}
        </div>
      </div>

      <OrderDetailDrawer
        order={selectedOrder}
        onClose={() => setSelectedOrderId(null)}
      />
    </AdminShell>
  );
}

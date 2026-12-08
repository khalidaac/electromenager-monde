"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import {
  CheckCircle2,
  Eye,
  Filter,
  MessageCircle,
  Printer,
  RefreshCw,
  Search,
  UserCheck,
} from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { OrderDetailDrawer } from "@/components/admin/OrderDetailDrawer";
import {
  FormulaBadge,
  OrderStatusBadge,
  PaymentStatusBadge,
} from "@/components/admin/StatusBadge";
import { useAdmin } from "@/lib/admin/AdminContext";
import { useAdminI18n } from "@/lib/admin/AdminI18nContext";
import type { AdminOrderStatus } from "@/lib/admin/types";
import {
  buildAdminWhatsAppUrl,
  ORDER_STATUS_META,
  printOrderInvoice,
} from "@/lib/admin/utils";
import {
  formatLocalizedDate,
  formatLocalizedPriceDA,
  localizeProduct,
  localizeWilaya,
} from "@/lib/i18n/localize";

export default function AdminOrdersPage() {
  const {
    orders,
    products,
    settings,
    updateOrderStatus,
    syncStorefrontOrders,
  } = useAdmin();
  const { adminLocale } = useAdminI18n();
  const t = useTranslations("Admin.ordersPage");
  const tStatus = useTranslations("Admin.status");
  const tCommon = useTranslations("Admin.common");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [formulaFilter, setFormulaFilter] = useState<string>("all");
  const [customerTypeFilter, setCustomerTypeFilter] = useState<"all" | "account" | "guest">("all");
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
      if (customerTypeFilter === "account" && !o.userId) return false;
      if (customerTypeFilter === "guest" && Boolean(o.userId)) return false;
      if (!q) return true;
      return (
        o.reference.toLowerCase().includes(q) ||
        o.customer.fullName.toLowerCase().includes(q) ||
        (o.customer.email ?? "").toLowerCase().includes(q) ||
        o.customer.phone.toLowerCase().includes(q) ||
        o.customer.wilaya.toLowerCase().includes(q) ||
        o.customer.commune.toLowerCase().includes(q)
      );
    });
  }, [orders, search, statusFilter, formulaFilter, customerTypeFilter]);

  const selectedOrder = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) ?? null,
    [orders, selectedOrderId]
  );

  const getFirstItemName = (order: (typeof orders)[number]) => {
    const item = order.items[0];
    if (!item) return "";
    const catalogMatch = products.find((p) => p.id === item.product.id);
    return localizeProduct(catalogMatch ?? item.product, adminLocale).name;
  };

  return (
    <AdminShell
      title={t("title")}
      subtitle={t("subtitle")}
      actions={
        <button
          type="button"
          onClick={() => syncStorefrontOrders()}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-[#0B1528] hover:bg-slate-50 cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5 text-emerald-600" />
          {t("syncStore")}
        </button>
      }
    >
      {/* Filtres */}
      <div className="mb-5 grid grid-cols-1 gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs md:grid-cols-12">
        <div className="relative md:col-span-5">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("searchPlaceholder")}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 ps-9 pe-3 text-xs sm:text-sm text-[#0B1528] focus:border-emerald-600 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="md:col-span-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0B1528] focus:border-emerald-600 focus:outline-none"
          >
            <option value="all">{t("allStatuses")}</option>
            {(Object.keys(ORDER_STATUS_META) as AdminOrderStatus[])
              .filter((st) => st !== "en_attente")
              .map((st) => (
                <option key={st} value={st}>
                  {tStatus(st)}
                </option>
              ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <select
            value={formulaFilter}
            onChange={(e) => setFormulaFilter(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0B1528] focus:border-emerald-600 focus:outline-none"
          >
            <option value="all">{t("allFormulas")}</option>
            <option value="1">{t("f1Label")}</option>
            <option value="2">{t("f2Label")}</option>
            <option value="3">{t("f3Label")}</option>
          </select>
        </div>

        <div className="md:col-span-2">
          <select
            value={customerTypeFilter}
            onChange={(e) =>
              setCustomerTypeFilter(e.target.value as "all" | "account" | "guest")
            }
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0B1528] focus:border-emerald-600 focus:outline-none"
          >
            <option value="all">{t("allCustomerTypes")}</option>
            <option value="account">{t("filterAccount")}</option>
            <option value="guest">{t("filterGuest")}</option>
          </select>
        </div>
      </div>

      {/* Tableau commandes */}
      <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <Filter className="h-3.5 w-3.5 text-emerald-600" />
            {t("shownCount", { count: filteredOrders.length })}
          </span>
        </div>

        {/* Vue Cartes Mobile */}
        <div className="divide-y divide-slate-100 md:hidden">
          {filteredOrders.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-slate-500">
              {t("empty")}
            </div>
          ) : (
            filteredOrders.map((order) => (
              <div
                key={`${order.id}-mobile`}
                onClick={() => setSelectedOrderId(order.id)}
                className="space-y-3 p-4 hover:bg-slate-50/70 cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-extrabold text-[#0B1528]" dir="ltr">
                      {order.reference}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {formatLocalizedDate(order.createdAtISO, adminLocale)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-end gap-1.5">
                    <FormulaBadge formula={order.formula} />
                    <OrderStatusBadge status={order.status} />
                  </div>
                </div>

                <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3 text-xs space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-bold text-[#0B1528] truncate">
                      <span className="truncate">{order.customer.fullName}</span>
                      {order.userId && (
                        <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-emerald-100 px-1.5 py-0.5 text-[9px] font-bold text-emerald-800">
                          <UserCheck className="h-2.5 w-2.5" />
                          {t("accountBadge")}
                        </span>
                      )}
                    </span>
                    <span className="font-semibold text-slate-600 shrink-0" dir="ltr">
                      {order.customer.phone}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 truncate">
                    {localizeWilaya(order.customer.wilaya, adminLocale)} •{" "}
                    {getFirstItemName(order)}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 text-xs">
                  <div>
                    <span className="font-extrabold text-[#0B1528]" dir="ltr">
                      {formatLocalizedPriceDA(order.totalDA, adminLocale)}
                    </span>
                    <p className="text-[11px] text-slate-500">
                      {tCommon("paid")}{" "}
                      <strong className="text-emerald-700" dir="ltr">
                        {formatLocalizedPriceDA(order.paidDA, adminLocale)}
                      </strong>{" "}
                      • {tCommon("remaining")}{" "}
                      <strong className="text-rose-600" dir="ltr">
                        {formatLocalizedPriceDA(order.remainingDA, adminLocale)}
                      </strong>
                    </p>
                  </div>
                  <PaymentStatusBadge status={order.paymentStatus} />
                </div>

                <div
                  className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5"
                  onClick={(e) => e.stopPropagation()}
                >
                  <select
                    aria-label={`${t("colStatus")} ${order.reference}`}
                    value={order.status}
                    onChange={(e) =>
                      updateOrderStatus(
                        order.id,
                        e.target.value as AdminOrderStatus
                      )
                    }
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#0B1528] focus:border-emerald-600 focus:outline-none"
                  >
                    {(Object.keys(ORDER_STATUS_META) as AdminOrderStatus[]).map((st) => (
                      <option key={st} value={st}>
                        {tStatus(st)}
                      </option>
                    ))}
                  </select>

                  <div className="inline-flex items-center gap-1">
                    {order.status === "en_attente" && (
                      <button
                        type="button"
                        title={t("confirm")}
                        onClick={() => updateOrderStatus(order.id, "confirmee")}
                        className="rounded-lg bg-emerald-50 p-1.5 text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                      </button>
                    )}
                    <a
                      href={buildAdminWhatsAppUrl(order)}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={t("whatsapp")}
                      className="rounded-lg bg-emerald-500/15 p-1.5 text-emerald-700 hover:bg-emerald-500/25"
                    >
                      <MessageCircle className="h-4 w-4" />
                    </a>
                    <button
                      type="button"
                      title={t("print")}
                      onClick={() => printOrderInvoice(order, settings)}
                      className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 cursor-pointer"
                    >
                      <Printer className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      title={t("viewDetails")}
                      onClick={() => setSelectedOrderId(order.id)}
                      className="rounded-lg border border-slate-200 p-1.5 text-[#0B1528] hover:bg-slate-100 cursor-pointer"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="hidden overflow-x-auto md:block">
          <table className="w-full text-start text-xs">
            <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-3 py-3 whitespace-nowrap">{t("colOrder")}</th>
                <th className="px-3 py-3 whitespace-nowrap">{t("colCustomerWilaya")}</th>
                <th className="px-3 py-3 whitespace-nowrap">{t("colProducts")}</th>
                <th className="px-3 py-3 whitespace-nowrap">{t("colFormula")}</th>
                <th className="px-3 py-3 whitespace-nowrap">{t("colPaidRemaining")}</th>
                <th className="px-3 py-3 whitespace-nowrap">{t("colStatus")}</th>
                <th className="px-3 py-3 text-end whitespace-nowrap">{t("colActions")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-sm text-slate-500">
                    {t("empty")}
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => {
                  const firstProductName = getFirstItemName(order);
                  return (
                    <tr
                      key={order.id}
                      onClick={() => setSelectedOrderId(order.id)}
                      className="transition-colors hover:bg-slate-50/90 cursor-pointer"
                    >
                      <td className="px-3 py-3 whitespace-nowrap">
                        <div className="font-extrabold text-[#0B1528]" dir="ltr">
                          {order.reference}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {formatLocalizedDate(order.createdAtISO, adminLocale)}
                        </div>
                      </td>

                      <td className="px-3 py-3 max-w-[185px]">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate font-bold text-[#0B1528]">
                            {order.customer.fullName}
                          </span>
                          <span
                            className={`inline-flex shrink-0 items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[9px] font-bold ${
                              order.userId
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {order.userId ? t("accountBadge") : t("guestBadge")}
                          </span>
                        </div>
                        <div className="whitespace-nowrap text-[11px] text-slate-500" dir="ltr">
                          {order.customer.phone}
                        </div>
                        <div className="truncate text-[11px] text-slate-400">
                          {localizeWilaya(order.customer.wilaya, adminLocale)}
                        </div>
                      </td>

                      <td className="px-3 py-3 max-w-[180px]">
                        <div
                          className="max-w-[165px] truncate font-semibold text-[#0B1528]"
                          title={firstProductName}
                        >
                          {firstProductName}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {t("itemsCount", {
                            count: order.items.reduce((s, i) => s + i.quantity, 0),
                          })}
                        </div>
                      </td>

                      <td className="px-3 py-3 whitespace-nowrap">
                        <FormulaBadge formula={order.formula} />
                        <div className="mt-1 flex flex-wrap items-center gap-1">
                          {(order.cashPaymentMethod === "visa" ||
                            order.advancePaymentMethod === "visa" ||
                            order.internationalPayer?.method === "visa") && (
                            <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                              Visa
                            </span>
                          )}
                          {(order.cashPaymentMethod === "paypal" ||
                            order.advancePaymentMethod === "paypal" ||
                            order.internationalPayer?.method === "paypal") && (
                            <span className="rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 text-[10px] font-bold text-sky-700">
                              PayPal
                            </span>
                          )}
                          {(order.cashPaymentMethod === "edahabia" ||
                            order.advancePaymentMethod === "edahabia" ||
                            Boolean(order.edahabiaPayer)) && (
                            <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                              Edahabia
                            </span>
                          )}
                          {order.currency === "EUR" && (
                            <span className="rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                              EUR (€)
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-3 py-3 whitespace-nowrap">
                        <div className="flex items-center gap-1.5 font-extrabold text-[#0B1528]">
                          <span dir="ltr">
                            {formatLocalizedPriceDA(order.totalDA, adminLocale)}
                          </span>
                          <PaymentStatusBadge status={order.paymentStatus} />
                        </div>
                        <div className="mt-0.5 text-[11px] text-slate-500">
                          {tCommon("paid")} :{" "}
                          <strong className="text-emerald-700" dir="ltr">
                            {formatLocalizedPriceDA(order.paidDA, adminLocale)}
                          </strong>
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {tCommon("remaining")} :{" "}
                          <strong className="text-rose-600" dir="ltr">
                            {formatLocalizedPriceDA(order.remainingDA, adminLocale)}
                          </strong>
                        </div>
                      </td>

                      <td
                        className="px-3 py-3 whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="space-y-1.5">
                          <OrderStatusBadge status={order.status} />
                          <select
                            aria-label={`${t("colStatus")} ${order.reference}`}
                            value={order.status}
                            onChange={(e) =>
                              updateOrderStatus(
                                order.id,
                                e.target.value as AdminOrderStatus
                              )
                            }
                            className="block w-full max-w-[120px] rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-[#0B1528] focus:border-emerald-600 focus:outline-none"
                          >
                            {(Object.keys(ORDER_STATUS_META) as AdminOrderStatus[]).map(
                              (st) => (
                                <option key={st} value={st}>
                                  {tStatus(st)}
                                </option>
                              )
                            )}
                          </select>
                        </div>
                      </td>

                      <td
                        className="px-3 py-3 text-end whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-1">
                          {order.status === "en_attente" && (
                            <button
                              type="button"
                              title={t("confirm")}
                              onClick={() => updateOrderStatus(order.id, "confirmee")}
                              className="rounded-lg bg-emerald-50 p-1.5 text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                            >
                              <CheckCircle2 className="h-4 w-4" />
                            </button>
                          )}
                          <a
                            href={buildAdminWhatsAppUrl(order)}
                            target="_blank"
                            rel="noopener noreferrer"
                            title={t("whatsapp")}
                            className="rounded-lg bg-emerald-500/15 p-1.5 text-emerald-700 hover:bg-emerald-500/25"
                          >
                            <MessageCircle className="h-4 w-4" />
                          </a>
                          <button
                            type="button"
                            title={t("print")}
                            onClick={() => printOrderInvoice(order, settings)}
                            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 cursor-pointer"
                          >
                            <Printer className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            title={t("viewDetails")}
                            onClick={() => setSelectedOrderId(order.id)}
                            className="rounded-lg border border-slate-200 p-1.5 text-[#0B1528] hover:bg-slate-100 cursor-pointer"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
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

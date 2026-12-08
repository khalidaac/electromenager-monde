"use client";

import React, { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import {
  CheckCircle2,
  CreditCard,
  Mail,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  Printer,
  Save,
  Trash2,
  User,
  UserCheck,
  X,
  XCircle,
} from "lucide-react";
import { useAdmin } from "@/lib/admin/AdminContext";
import { WarrantyBadge } from "@/components/ui/WarrantyBadge";
import { useAdminI18n } from "@/lib/admin/AdminI18nContext";
import type {
  AdminOrder,
  AdminOrderStatus,
  AdminPaymentStatus,
} from "@/lib/admin/types";
import {
  buildAdminWhatsAppUrl,
  ORDER_STATUS_META,
  printOrderInvoice,
} from "@/lib/admin/utils";
import { formatPriceEURFromDA } from "@/data/currency";
import {
  formatLocalizedDate,
  formatLocalizedEUR,
  formatLocalizedPriceDA,
  getLocalizedPaymentMethodLabel,
  localizeProduct,
  localizeWilaya,
} from "@/lib/i18n/localize";
import { FormulaBadge, OrderStatusBadge, PaymentStatusBadge } from "./StatusBadge";

interface OrderDetailDrawerProps {
  order: AdminOrder | null;
  onClose: () => void;
}

export function OrderDetailDrawer({ order, onClose }: OrderDetailDrawerProps) {
  const {
    settings,
    products,
    updateOrderStatus,
    updateOrderPayment,
    updateOrderNotes,
    deleteOrder,
  } = useAdmin();
  const { adminLocale } = useAdminI18n();
  const t = useTranslations("Admin.drawer");
  const tStatus = useTranslations("Admin.status");
  const tBadges = useTranslations("Admin.badges");
  const tCommon = useTranslations("Admin.common");

  const [paidInput, setPaidInput] = useState("0");
  const [paymentStatus, setPaymentStatus] = useState<AdminPaymentStatus>("en_attente");
  const [paidMonths, setPaidMonths] = useState("0");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (!order) return;
    setPaidInput(String(order.paidDA));
    setPaymentStatus(order.paymentStatus);
    setPaidMonths(String(order.installmentPaidMonths ?? 0));
    setNotes(order.notes ?? "");
  }, [order]);

  if (!order) return null;

  const formulaDescKey =
    order.formula === 1 ? "f1Desc" : order.formula === 2 ? "f2Desc" : "f3Desc";
  const whatsappUrl = buildAdminWhatsAppUrl(order);

  const handleSavePayment = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPaid = Number(paidInput) || 0;
    const monthsNum = order.formula === 3 ? Number(paidMonths) || 0 : undefined;
    updateOrderPayment(order.id, numericPaid, paymentStatus, monthsNum);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true">
      <div
        className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
        onClick={onClose}
      />

      <aside className="relative z-10 flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-extrabold text-[#0B1528]">
                {t("orderTitle", { ref: order.reference })}
              </h2>
              <OrderStatusBadge status={order.status} />
            </div>
            <p className="mt-1 text-xs text-slate-500">
              {t("createdOn", {
                date: formatLocalizedDate(order.createdAtISO, adminLocale, true),
                source: order.source === "admin" ? t("sourceAdmin") : t("sourceStore"),
              })}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t("closeAria")}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {/* Barre d'actions rapides */}
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-3">
            {order.status !== "confirmee" && order.status !== "livree" && (
              <button
                type="button"
                onClick={() => updateOrderStatus(order.id, "confirmee")}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                {t("confirmOrder")}
              </button>
            )}

            {order.status !== "annulee" && (
              <button
                type="button"
                onClick={() => updateOrderStatus(order.id, "annulee")}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 cursor-pointer"
              >
                <XCircle className="h-3.5 w-3.5" />
                {t("cancelOrder")}
              </button>
            )}

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#25D366] px-3 py-2 text-xs font-bold text-white hover:brightness-95"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              {t("whatsappClient")}
            </a>

            <button
              type="button"
              onClick={() => printOrderInvoice(order, settings)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-[#0B1528] hover:bg-slate-100 cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              {t("printInvoice")}
            </button>
          </div>

          {/* Changement de statut */}
          <div className="rounded-2xl border border-slate-200 p-4">
            <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">
              {t("processingStatus")}
            </label>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(ORDER_STATUS_META) as AdminOrderStatus[]).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => updateOrderStatus(order.id, st)}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                    order.status === st
                      ? "border-[#0B1528] bg-[#0B1528] text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                  }`}
                >
                  {tStatus(st)}
                </button>
              ))}
            </div>
          </div>

          {/* Client & Livraison */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <User className="h-3.5 w-3.5 text-emerald-600" />
                  {t("clientLabel")}
                </div>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    order.userId
                      ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {order.userId && <UserCheck className="h-3 w-3" />}
                  {order.userId ? t("accountCustomerBadge") : t("guestCustomerBadge")}
                </span>
              </div>
              <p className="text-sm font-extrabold text-[#0B1528]">
                {order.customer.fullName}
              </p>
              <a
                href={`tel:${order.customer.phone.replace(/\s+/g, "")}`}
                dir="ltr"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:underline"
              >
                <Phone className="h-3.5 w-3.5" />
                {order.customer.phone}
              </a>
              {order.customer.email && (
                <a
                  href={`mailto:${order.customer.email}`}
                  dir="ltr"
                  className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0B1528]"
                >
                  <Mail className="h-3.5 w-3.5 text-emerald-600" />
                  <span className="truncate">{order.customer.email}</span>
                </a>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                <MapPin className="h-3.5 w-3.5 text-emerald-600" />
                {t("addressWilaya")}
              </div>
              <p className="text-sm font-extrabold text-[#0B1528]">
                {localizeWilaya(order.customer.wilaya, adminLocale)}
              </p>
              <p className="text-xs text-slate-600">
                {order.customer.commune} — {order.customer.address}
              </p>
              {order.customer.instructions && (
                <p className="text-[11px] italic text-slate-500">
                  {t("deliveryNote", { note: order.customer.instructions })}
                </p>
              )}
            </div>
          </div>

          {/* Formule & Détails financiers */}
          <div className="rounded-2xl border border-slate-200 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-emerald-600" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {t("formulaAmounts")}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <FormulaBadge formula={order.formula} />
                <PaymentStatusBadge status={order.paymentStatus} />
              </div>
            </div>

            <p className="text-xs text-slate-600">
              {tBadges(formulaDescKey)}
              {order.cashPaymentMethod &&
                ` • ${getLocalizedPaymentMethodLabel(order.cashPaymentMethod, adminLocale)}`}
              {order.advancePaymentMethod &&
                t("advancePrefix", {
                  method: getLocalizedPaymentMethodLabel(
                    order.advancePaymentMethod,
                    adminLocale
                  ),
                })}
            </p>

            {order.currency === "EUR" && (
              <div className="rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-bold text-sky-900">
                {t("eurBilled", {
                  amount:
                    order.totalEUR !== undefined
                      ? formatLocalizedEUR(order.totalEUR, adminLocale)
                      : formatPriceEURFromDA(order.totalDA),
                })}
              </div>
            )}

            <div className="grid grid-cols-3 gap-3 rounded-xl bg-slate-50 p-3">
              <div>
                <p className="text-[10px] font-bold uppercase text-slate-500">{t("total")}</p>
                <p className="text-sm font-extrabold text-[#0B1528]" dir="ltr">
                  {formatLocalizedPriceDA(order.totalDA, adminLocale)}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase text-slate-500">{t("paid")}</p>
                <p className="text-sm font-extrabold text-emerald-700" dir="ltr">
                  {formatLocalizedPriceDA(order.paidDA, adminLocale)}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase text-slate-500">
                  {t("remaining")}
                </p>
                <p className="text-sm font-extrabold text-rose-600" dir="ltr">
                  {formatLocalizedPriceDA(order.remainingDA, adminLocale)}
                </p>
              </div>
            </div>

            {order.baridimobPayer && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 text-xs space-y-1">
                <p className="font-bold text-emerald-900">
                  {t("baridimobSenderTitle")}
                </p>
                <p className="text-emerald-800">
                  {t("holderPrefix")} <strong>{order.baridimobPayer.senderAccountName}</strong> •{" "}
                  {t("phonePrefix")}{" "}
                  <strong dir="ltr">{order.baridimobPayer.senderPhone}</strong>
                </p>
                <p className="font-mono text-emerald-900" dir="ltr">
                  RIP : {order.baridimobPayer.senderRip}
                  {order.baridimobPayer.transactionRef
                    ? ` • Ref : ${order.baridimobPayer.transactionRef}`
                    : ""}
                </p>
              </div>
            )}

            {order.edahabiaPayer && (
              <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3 text-xs space-y-1">
                <p className="font-bold text-amber-900">
                  {t("edahabiaSenderTitle")}
                </p>
                <p className="text-amber-800">
                  {t("holderPrefix")} <strong>{order.edahabiaPayer.holderName}</strong> •{" "}
                  {t("phonePrefix")}{" "}
                  <strong dir="ltr">{order.edahabiaPayer.phone}</strong>
                </p>
                <p className="font-mono text-amber-900" dir="ltr">
                  {t("cardLast4Prefix")} •••• {order.edahabiaPayer.cardLast4}
                  {order.edahabiaPayer.transactionRef
                    ? ` • Ref : ${order.edahabiaPayer.transactionRef}`
                    : ""}
                </p>
              </div>
            )}

            {order.internationalPayer && (
              <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-3 text-xs space-y-1">
                <p className="font-bold text-sky-900">
                  {t("internationalSenderTitle", {
                    method:
                      order.internationalPayer.method === "paypal" ? "PayPal" : "Visa",
                  })}
                </p>
                <p className="text-sky-800">
                  {t("holderPrefix")} <strong>{order.internationalPayer.holderName}</strong> •{" "}
                  {t("emailPrefix")}{" "}
                  <strong dir="ltr">{order.internationalPayer.email}</strong>
                </p>
                <p className="font-mono text-sky-900" dir="ltr">
                  {order.internationalPayer.cardLast4
                    ? `${t("cardLast4Prefix")} •••• ${order.internationalPayer.cardLast4}`
                    : ""}
                  {order.internationalPayer.cardLast4 && order.internationalPayer.transactionRef
                    ? " • "
                    : ""}
                  {order.internationalPayer.transactionRef
                    ? `Ref : ${order.internationalPayer.transactionRef}`
                    : ""}
                </p>
              </div>
            )}

            {order.formula === 3 && (
              <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-3 text-xs text-teal-900">
                {t("faciliteNotice", {
                  monthly: formatLocalizedPriceDA(
                    Math.round(order.totalDA / 3),
                    adminLocale
                  ),
                })}
                {order.dueDateLabel
                  ? t("dueDatePrefix", { date: order.dueDateLabel })
                  : ""}
              </div>
            )}

            <form
              onSubmit={handleSavePayment}
              className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-3 sm:grid-cols-3"
            >
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-600">
                  {t("amountCollectedDA")}
                </label>
                <input
                  type="number"
                  dir="ltr"
                  min={0}
                  max={order.totalDA}
                  value={paidInput}
                  onChange={(e) => setPaidInput(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-[#0B1528] focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-600">
                  {t("paymentStatus")}
                </label>
                <select
                  value={paymentStatus}
                  onChange={(e) =>
                    setPaymentStatus(e.target.value as AdminPaymentStatus)
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-[#0B1528] focus:border-emerald-600 focus:outline-none"
                >
                  <option value="en_attente">{t("paidEnAttente")}</option>
                  <option value="partiel">{t("paidPartiel")}</option>
                  <option value="paye">{t("paidFull")}</option>
                  <option value="rembourse">{t("paidRefunded")}</option>
                </select>
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#0B1528] px-3 py-2 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer"
                >
                  <Save className="h-3.5 w-3.5" />
                  {t("updateBtn")}
                </button>
              </div>

              {order.formula === 3 && (
                <div className="sm:col-span-3">
                  <label className="mb-1 block text-[11px] font-bold text-slate-600">
                    {t("installmentsPaid")}
                  </label>
                  <select
                    value={paidMonths}
                    onChange={(e) => setPaidMonths(e.target.value)}
                    className="w-full sm:w-56 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-[#0B1528]"
                  >
                    <option value="0">{t("months0")}</option>
                    <option value="1">{t("months1")}</option>
                    <option value="2">{t("months2")}</option>
                    <option value="3">{t("months3")}</option>
                  </select>
                </div>
              )}
            </form>
          </div>

          {/* Articles commandés */}
          <div className="rounded-2xl border border-slate-200 p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              <Package className="h-4 w-4 text-emerald-600" />
              {t("orderedProducts", {
                count: order.items.reduce((s, i) => s + i.quantity, 0),
              })}
            </div>

            <div className="divide-y divide-slate-100">
              {order.items.map((item, idx) => {
                const catalogMatch = products.find((p) => p.id === item.product.id);
                const localized = localizeProduct(catalogMatch ?? item.product, adminLocale);
                return (
                  <div
                    key={`${item.product.id}-${idx}`}
                    className="flex items-center gap-3 py-2.5"
                  >
                    <img
                      src={item.product.image}
                      alt={localized.name}
                      className="h-12 w-14 shrink-0 rounded-xl border border-slate-200 bg-slate-50 object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-[#0B1528]">
                        {localized.name}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {item.product.brand}
                        {item.selectedColor ? ` • ${item.selectedColor}` : ""} • {t("qty")}{" "}
                        <strong>{item.quantity}</strong>
                      </p>
                      <div className="mt-1">
                        <WarrantyBadge
                          warrantyInput={catalogMatch ?? item.product}
                          locale={adminLocale}
                          variant="rule"
                        />
                      </div>
                    </div>
                    <div className="text-end text-xs font-extrabold text-[#0B1528]" dir="ltr">
                      {formatLocalizedPriceDA(
                        item.product.priceDA * item.quantity,
                        adminLocale
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Note interne */}
          <div className="rounded-2xl border border-slate-200 p-4 space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
              {t("internalNote")}
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t("internalNotePlaceholder")}
              className="w-full rounded-xl border border-slate-200 p-3 text-xs text-[#0B1528] focus:border-emerald-600 focus:outline-none"
            />
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  if (window.confirm(t("deleteConfirm", { ref: order.reference }))) {
                    deleteOrder(order.id);
                    onClose();
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {tCommon("delete")}
              </button>
              <button
                type="button"
                onClick={() => updateOrderNotes(order.id, notes)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-bold text-[#0B1528] hover:bg-slate-200 cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" />
                {t("saveNote")}
              </button>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}

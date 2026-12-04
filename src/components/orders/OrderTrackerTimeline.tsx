"use client";

import React from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardCheck,
  MapPin,
  MessageCircle,
  Package,
  Truck,
  XCircle,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import type { TrackedOrderView } from "@/data/orderTracking";
import { BARIDIMOB_OFFICIAL_ACCOUNT, formatWilayaShort } from "@/data/wilayas";
import type { AdminOrderStatus } from "@/lib/admin/types";
import {
  formatLocalizedDate,
  formatLocalizedPriceDA,
  localizeWilaya,
} from "@/lib/i18n/localize";

const STATUS_BADGE_CLASS: Record<AdminOrderStatus, string> = {
  en_attente: "border-amber-200 bg-amber-50 text-amber-800",
  confirmee: "border-sky-200 bg-sky-50 text-sky-800",
  en_preparation: "border-indigo-200 bg-indigo-50 text-indigo-800",
  expediee: "border-violet-200 bg-violet-50 text-violet-800",
  livree: "border-emerald-200 bg-emerald-50 text-emerald-800",
  annulee: "border-rose-200 bg-rose-50 text-rose-800",
};

export function OrderTrackerTimeline({
  order,
  compact = false,
  showFullPageLink = false,
}: {
  order: TrackedOrderView;
  compact?: boolean;
  showFullPageLink?: boolean;
}) {
  const t = useTranslations("Tracking");
  const locale = useLocale() as AppLocale;

  const steps: {
    key: Exclude<AdminOrderStatus, "annulee">;
    label: string;
    desc: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      key: "en_attente",
      label: t("statusReceived"),
      desc: t("statusReceivedDesc"),
      icon: ClipboardCheck,
    },
    {
      key: "confirmee",
      label: t("statusConfirmed"),
      desc: t("statusConfirmedDesc"),
      icon: CheckCircle2,
    },
    {
      key: "en_preparation",
      label: t("statusPreparing"),
      desc: t("statusPreparingDesc"),
      icon: Package,
    },
    {
      key: "expediee",
      label: t("statusShipped"),
      desc: t("statusShippedDesc"),
      icon: Truck,
    },
    {
      key: "livree",
      label: t("statusDelivered"),
      desc: t("statusDeliveredDesc"),
      icon: Check,
    },
  ];

  const statusLabels: Record<AdminOrderStatus, string> = {
    en_attente: t("statusReceived"),
    confirmee: t("statusConfirmed"),
    en_preparation: t("statusPreparing"),
    expediee: t("statusShipped"),
    livree: t("statusDelivered"),
    annulee: t("statusCancelled"),
  };

  const isCancelled = order.status === "annulee";
  const activeStepIndex = isCancelled
    ? -1
    : Math.max(
        0,
        steps.findIndex((s) => s.key === order.status)
      );

  const waTrackingHref = `${BARIDIMOB_OFFICIAL_ACCOUNT.whatsappHref}?text=${encodeURIComponent(
    `${order.reference} (${order.customerName})`
  )}`;

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-4 py-4 sm:px-6">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0B1528] text-emerald-400">
            <Truck className="h-4.5 w-4.5" />
          </span>
          <div>
            <h2 className="text-sm font-extrabold text-[#0B1528] sm:text-base">
              {t("title")}
            </h2>
            <p className="text-[11px] text-slate-500">
              <strong dir="ltr" className="font-mono text-[#0B1528]">
                {order.reference}
              </strong>{" "}
              • {formatLocalizedDate(order.updatedAtISO, locale)}
            </p>
          </div>
        </div>

        <span
          className={`inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-extrabold ${STATUS_BADGE_CLASS[order.status]}`}
        >
          {statusLabels[order.status]}
        </span>
      </div>

      <div className="p-4 sm:p-6 space-y-5">
        {isCancelled ? (
          <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800">
            <XCircle className="mt-0.5 h-4.5 w-4.5 shrink-0 text-rose-600" />
            <div>
              <p className="font-extrabold">{t("statusCancelled")}</p>
              <p dir="ltr" className="mt-0.5 text-rose-700">
                WhatsApp: {BARIDIMOB_OFFICIAL_ACCOUNT.whatsappDisplay}
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-5 sm:gap-2">
            {steps.map((step, idx) => {
              const Icon = step.icon;
              const isDone = idx < activeStepIndex;
              const isCurrent = idx === activeStepIndex;
              const isReached = isDone || isCurrent;

              return (
                <div
                  key={step.key}
                  className={`relative flex items-center gap-3 rounded-xl border p-3 transition-colors sm:flex-col sm:items-center sm:text-center sm:p-3 ${
                    isCurrent
                      ? "border-emerald-500 bg-emerald-50/70 shadow-2xs"
                      : isDone
                        ? "border-emerald-200 bg-white"
                        : "border-slate-200/80 bg-slate-50/60 opacity-70"
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                      isCurrent
                        ? "bg-emerald-600 text-white ring-4 ring-emerald-500/20"
                        : isDone
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-slate-200 text-slate-500"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>

                  <div className="min-w-0 flex-1 sm:flex-none">
                    <p
                      className={`text-xs font-extrabold ${
                        isReached ? "text-[#0B1528]" : "text-slate-500"
                      }`}
                    >
                      {step.label}
                    </p>
                    <p className="text-[10px] text-slate-500">{step.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {!compact && (
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 text-xs sm:grid-cols-3">
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {t("deliveryDestination")}
              </span>
              <p className="mt-1 font-extrabold text-[#0B1528]">{order.customerName}</p>
              <p className="mt-0.5 inline-flex items-center gap-1 text-slate-600">
                <MapPin className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                <span>
                  {formatWilayaShort(localizeWilaya(order.wilaya, locale))} • {order.commune}
                </span>
              </p>
            </div>

            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {t("paymentAndFormula")}
              </span>
              <p className="mt-1 font-extrabold text-[#0B1528]">
                {t("formulaLabel", { formula: order.formula })}
              </p>
              <p className="mt-0.5 text-slate-600">{order.paymentMethodLabel}</p>
            </div>

            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {t("financialTitle")}
              </span>
              <p className="mt-1 font-extrabold text-[#0B1528]">
                {t("totalLabel")} :{" "}
                <span className="ltr-keep">
                  {formatLocalizedPriceDA(order.totalDA, locale)}
                </span>
              </p>
              <p className="mt-0.5 text-slate-600">
                {t("paidLabel")} :{" "}
                <strong className="ltr-keep text-emerald-700">
                  {formatLocalizedPriceDA(order.paidDA, locale)}
                </strong>{" "}
                • {t("remainingLabel")} :{" "}
                <strong className="ltr-keep text-[#0B1528]">
                  {formatLocalizedPriceDA(order.remainingDA, locale)}
                </strong>
              </p>
            </div>
          </div>
        )}

        {order.statusHistory && order.statusHistory.length > 0 && (
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 space-y-2">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {t("historyTitle")}
            </span>
            <ul className="space-y-1.5 text-xs text-slate-600">
              {order.statusHistory.map((h) => (
                <li
                  key={h.id}
                  className="flex flex-wrap items-center justify-between gap-2"
                >
                  <span className="font-semibold text-[#0B1528]">
                    {statusLabels[h.newStatus] ?? h.newStatus}
                    {h.note ? ` — ${h.note}` : ""}
                  </span>
                  <span dir="ltr" className="font-mono text-[11px] text-slate-400">
                    {formatLocalizedDate(h.changedAtISO, locale)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-100 pt-3">
          <a
            href={waTrackingHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100 transition-colors"
          >
            <MessageCircle className="h-4 w-4" />
            <span>{t("whatsappTrackCta")}</span>
          </a>

          {showFullPageLink && (
            <Link
              href={`/suivi-commande?ref=${encodeURIComponent(order.reference)}&phone=${encodeURIComponent(order.phone)}`}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B1528] px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-800 transition-colors"
            >
              <span>{t("openTrackingPage")}</span>
              <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}

"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { CheckCircle2 } from "lucide-react";

export function PaymentOptionsSection() {
  const t = useTranslations("PaymentOptions");

  return (
    <section id="paiement" className="mx-auto max-w-6xl px-4 py-9 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-6">
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-shadow hover:shadow-md sm:p-6">
          <div>
            <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-700">
              {t("cashBadge")}
            </span>

            <h3 className="mt-4 text-2xl font-extrabold tracking-tight text-[#0B1528]">
              {t("cashTitle")}
            </h3>
            <p className="mt-1.5 text-sm text-slate-500">{t("cashSubtitle")}</p>

            <div className="mt-6 rounded-2xl border border-slate-200/80 bg-slate-50 p-5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                {t("cashAmountLabel")}
              </span>
              <div className="mt-1.5 flex flex-wrap items-baseline gap-2">
                <span className="text-2xl font-extrabold text-[#0B1528] sm:text-3xl">
                  {t("cashAmountValue")}
                </span>
                <span className="text-xs font-medium text-slate-500">
                  {t("cashAmountSub")}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-slate-500">{t("cashNoDocs")}</p>
            </div>

            <ul className="mt-6 space-y-3.5">
              {[
                t("cashFeature1"),
                t("cashFeature2"),
                t("cashFeature3"),
                t("cashFeature4"),
              ].map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-slate-700">
                  <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-emerald-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl bg-[#0B1528] p-5 text-white shadow-xl sm:p-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -end-16 -top-16 h-56 w-56 rounded-full bg-emerald-500/15 blur-3xl"
          />

          <div className="relative">
            <span className="inline-flex items-center rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
              {t("easyBadge")}
            </span>

            <h3 className="mt-4 text-2xl font-extrabold tracking-tight text-white">
              {t("easyTitle")}
            </h3>
            <p className="mt-1.5 text-sm text-slate-300">{t("easySubtitle")}</p>

            <div className="mt-6 rounded-2xl border border-white/15 bg-white/[0.06] p-5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                {t("easyNoDown")}
              </span>
              <div className="mt-1.5 flex flex-wrap items-baseline gap-2">
                <span className="text-2xl font-extrabold text-emerald-400 sm:text-3xl">
                  {t("easyValue")}
                </span>
                <span className="text-xs font-medium text-slate-300">
                  {t("easySub")}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-slate-300">{t("easyHint")}</p>
            </div>

            <ul className="mt-6 space-y-3.5">
              {[t("easyFeature1"), t("easyFeature2"), t("easyFeature3")].map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-slate-200">
                  <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-emerald-400" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

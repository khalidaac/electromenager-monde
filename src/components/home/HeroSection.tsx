"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import {
  ArrowRight,
  CreditCard,
  LayoutGrid,
  ShieldCheck,
  Store,
  Truck,
} from "lucide-react";

const FACADE_IMAGE_URL =
  "https://ik.imagekit.io/vcnui50e1l/images/facade-magasin.jpg";
const FACADE_IMAGE_FALLBACK = "/images/facade-magasin.jpg";

export function HeroSection() {
  const t = useTranslations("Hero");
  const [facadeSrc, setFacadeSrc] = useState(FACADE_IMAGE_URL);

  return (
    <section className="mx-auto max-w-6xl px-4 pt-4 pb-6 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-2xl border border-emerald-400/20 bg-gradient-to-br from-[#081326] via-[#0B1B31] to-[#082B2E] px-5 py-6 shadow-xl sm:px-8 sm:py-7 lg:px-10 lg:py-8">
        {/* Ligne lumineuse discrète inspirée du bandeau vert de la façade */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-400/80 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -end-24 -top-24 h-64 w-64 rounded-full bg-emerald-500/12 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 start-1/3 h-56 w-56 rounded-full bg-teal-400/8 blur-3xl"
        />

        <div className="relative grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Partie gauche : identité et présentation de l'enseigne */}
          <div className="lg:col-span-6 space-y-4">
            <div className="inline-flex items-center rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-emerald-300 sm:text-[11px]">
              <span>{t("badge")}</span>
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl lg:text-[34px] lg:leading-[1.14]">
              {t("title")}
            </h1>

            <p className="max-w-xl text-xs leading-relaxed text-slate-200/90 sm:text-sm">
              {t("subtitle")}
            </p>

            <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
              <a
                href="#categories"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-emerald-600/20 transition-all hover:bg-emerald-500 sm:w-auto sm:text-sm"
              >
                <LayoutGrid className="h-4 w-4" />
                <span>{t("ctaProducts")}</span>
              </a>
              <a
                href="#qui-sommes-nous"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-white/10 sm:w-auto sm:text-sm"
              >
                <span>{t("ctaAbout")}</span>
                <ArrowRight className="h-4 w-4 text-emerald-400 rtl:rotate-180" />
              </a>
            </div>

            {/* Éléments complémentaires discrets */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/10 pt-3.5 text-[11px] font-medium text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <Truck className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                <span>{t("infoDelivery")}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                <span>{t("infoWarranty")}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CreditCard className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                <span>{t("infoPayments")}</span>
              </span>
            </div>
          </div>

          {/* Partie droite : photographie réelle de la façade Électroménager Monde */}
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-white/15 bg-white/[0.05] p-1.5 shadow-2xl sm:p-2">
              <div className="relative w-full overflow-hidden rounded-xl bg-[#081326]">
                <img
                  src={facadeSrc}
                  alt={t("facadeAlt")}
                  onError={() => {
                    if (facadeSrc !== FACADE_IMAGE_FALLBACK) {
                      setFacadeSrc(FACADE_IMAGE_FALLBACK);
                    }
                  }}
                  className="block w-full h-auto object-contain"
                />
              </div>

              <div className="mt-1.5 flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#081326]/90 px-3 py-2 text-[11px] text-slate-200">
                <span className="inline-flex min-w-0 items-center gap-1.5 truncate font-medium">
                  <Store className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span className="truncate">{t("facadeCaption")}</span>
                </span>
                <span
                  dir="ltr"
                  className="shrink-0 font-extrabold tracking-tight text-white"
                >
                  Électroménager<span className="text-emerald-400">Monde</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

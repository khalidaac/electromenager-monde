"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import {
  CreditCard,
  LayoutGrid,
  ShieldCheck,
  Store,
  Truck,
} from "lucide-react";

const FACADE_IMAGE_URL =
  "https://ik.imagekit.io/vcnui50e1l/images/facade-magasin.jpg";
const FACADE_IMAGE_FALLBACK = "/images/facade-magasin.jpg";

export function AboutBrandSection() {
  const t = useTranslations("AboutBrand");
  const [imgSrc, setImgSrc] = useState(FACADE_IMAGE_URL);

  const commitments = [
    {
      icon: LayoutGrid,
      title: t("c1Title"),
      description: t("c1Desc"),
    },
    {
      icon: CreditCard,
      title: t("c2Title"),
      description: t("c2Desc"),
    },
    {
      icon: ShieldCheck,
      title: t("c3Title"),
      description: t("c3Desc"),
    },
    {
      icon: Truck,
      title: t("c4Title"),
      description: t("c4Desc"),
    },
  ];

  return (
    <section
      id="qui-sommes-nous"
      className="scroll-mt-20 border-b border-slate-200/70 bg-gradient-to-b from-white to-[#F8FAFC] py-8 sm:py-10"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-7">
        {/* Bloc institutionnel Qui sommes-nous ? */}
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7 space-y-3.5">
            <span className="block text-[10px] font-extrabold uppercase tracking-widest text-emerald-700 sm:text-[11px]">
              {t("eyebrow")}
            </span>

            <h2 className="text-xl font-extrabold tracking-tight text-[#0B1528] sm:text-2xl">
              {t("title")}
            </h2>

            <div className="space-y-2.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
              <p>{t("p1")}</p>
              <p>{t("p2")}</p>
              <p>{t("p3")}</p>
            </div>

            <div className="pt-1">
              <div className="inline-flex items-center rounded-xl border border-emerald-200 bg-emerald-50/80 px-3.5 py-2 text-xs font-bold text-[#0B1528]">
                <span>{t("brandQuote")}</span>
              </div>
            </div>
          </div>

          {/* Seconde présentation visuelle sobre de l'enseigne */}
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-[#0B1528] p-2 shadow-sm">
              <div className="overflow-hidden rounded-xl bg-[#081326]">
                <img
                  src={imgSrc}
                  alt={t("facadeDetailAlt")}
                  onError={() => {
                    if (imgSrc !== FACADE_IMAGE_FALLBACK) {
                      setImgSrc(FACADE_IMAGE_FALLBACK);
                    }
                  }}
                  className="block w-full h-auto object-contain"
                />
              </div>
              <div className="mt-2 flex items-center gap-2.5 px-2 pb-1 text-white">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
                  <Store className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-white">
                    {t("showroomLabel")}
                  </p>
                  <p className="truncate text-[11px] text-slate-300">
                    {t("showroomSub")}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Petit bloc compact : Nos engagements */}
        <div className="border-t border-slate-200/80 pt-6">
          <div className="mb-3.5 flex items-center gap-2">
            <span className="h-3.5 w-1 rounded-full bg-emerald-500" />
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0B1528] sm:text-sm">
              {t("commitmentsHeading")}
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {commitments.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-2xs transition-colors hover:border-emerald-500/40"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0B1528] text-emerald-400">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs font-extrabold uppercase tracking-wide text-[#0B1528]">
                      {item.title}
                    </h4>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-slate-600">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

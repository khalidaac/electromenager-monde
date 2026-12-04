"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { BadgeCheck, Banknote, ShieldCheck, Truck } from "lucide-react";

export function WhyChooseUsSection() {
  const t = useTranslations("WhyUs");

  const advantages = [
    {
      icon: ShieldCheck,
      title: t("adv1Title"),
      description: t("adv1Desc"),
    },
    {
      icon: Truck,
      title: t("adv2Title"),
      description: t("adv2Desc"),
    },
    {
      icon: BadgeCheck,
      title: t("adv3Title"),
      description: t("adv3Desc"),
    },
    {
      icon: Banknote,
      title: t("adv4Title"),
      description: t("adv4Desc"),
    },
  ];

  return (
    <section
      id="engagements"
      className="border-t border-slate-200/70 bg-[#F8FAFC] py-10"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-600">
            {t("eyebrow")}
          </span>
          <h2 className="mt-1 text-xl font-extrabold tracking-tight text-[#0B1528] sm:text-2xl">
            {t("title")}
          </h2>
          <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-500">
            {t("subtitle")}
          </p>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {advantages.map((adv) => {
            const Icon = adv.icon;
            return (
              <div
                key={adv.title}
                className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-500/40 hover:shadow-md"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-3 text-sm font-bold text-[#0B1528]">{adv.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                  {adv.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

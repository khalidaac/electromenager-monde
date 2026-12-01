"use client";

import React from "react";
import { ArrowRight, LayoutGrid, ShieldCheck, Truck } from "lucide-react";

export function HeroSection() {
  return (
    <section className="mx-auto max-w-6xl px-4 pt-4 pb-6 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0B1528] via-[#0F1F36] to-[#0B3538] px-5 py-6 shadow-lg sm:px-8 sm:py-7 lg:px-10 lg:py-8">
        {/* Halo décoratif discret */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-emerald-500/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-teal-400/10 blur-3xl"
        />

        <div className="relative grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Colonne gauche : Texte + CTA */}
          <div className="lg:col-span-6 space-y-4">
            <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl lg:text-[32px] lg:leading-[1.16]">
              L&apos;Électroménager de référence à portée de main en Algérie.
            </h1>

            <p className="max-w-xl text-xs leading-relaxed text-slate-300 sm:text-sm">
              Équipez votre maison avec les plus grandes marques mondiales (Samsung, LG,
              Bosch, Condor…). Profitez d&apos;appareils 100 % authentiques garantis jusqu&apos;à
              24 mois (marques officielles en Algérie), livrés chez vous dans les 58 wilayas.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#categories"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-emerald-600/25 transition-all hover:bg-emerald-500 hover:-translate-y-0.5 sm:text-sm"
              >
                <LayoutGrid className="h-4 w-4" />
                <span>Découvrir les produits</span>
              </a>
              <a
                href="#promotions"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-white/10 sm:text-sm"
              >
                <span>Voir les promotions</span>
                <ArrowRight className="h-4 w-4 text-emerald-400" />
              </a>
            </div>
          </div>

          {/* Colonne droite : Visuel encadré */}
          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-white/[0.06] p-2 shadow-xl backdrop-blur-xs">
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl bg-slate-900">
                <img
                  src="/images/hero-kitchen.png"
                  alt="Cuisine moderne équipée d'un réfrigérateur multi-portes en inox"
                  className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1528]/75 via-transparent to-transparent" />

                {/* Bandeau inférieur incrusté */}
                <div className="absolute bottom-2.5 left-2.5 right-2.5 flex flex-col gap-2 rounded-xl border border-white/15 bg-[#0B1528]/85 px-3.5 py-2.5 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-white">
                      Réfrigérateur Multi-Portes Inverter 580L
                    </p>
                    <div className="mt-0.5 flex flex-wrap items-center gap-3 text-[10px] text-slate-300">
                      <span className="inline-flex items-center gap-1">
                        <Truck className="h-3 w-3 text-emerald-400" />
                        Livraison 58 Wilayas
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <ShieldCheck className="h-3 w-3 text-emerald-400" />
                        Garantie 24 Mois
                      </span>
                    </div>
                  </div>
                  <a
                    href="#promotions"
                    className="inline-flex shrink-0 items-center justify-center rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-bold text-white transition-colors hover:bg-emerald-500"
                  >
                    Voir l&apos;offre
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

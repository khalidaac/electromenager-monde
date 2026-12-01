import React from "react";
import { BadgeCheck, Banknote, ShieldCheck, Truck } from "lucide-react";

const ADVANTAGES = [
  {
    icon: ShieldCheck,
    title: "100% Neuf & Garanti (Algérie)",
    description:
      "Tous nos appareils sont neufs, scellés d'origine et couverts par la garantie 24 mois pour les marques officielles disponibles en Algérie (12 mois pour les autres marques).",
  },
  {
    icon: Truck,
    title: "Livraison Sécurisée 58 Wilayas",
    description:
      "Expédition rapide et soignée à domicile ou en point relais partout en Algérie avec suivi de livraison en temps réel.",
  },
  {
    icon: BadgeCheck,
    title: "Zéro Frais Cachés, Prix Transparents",
    description:
      "Le tarif affiché est le prix final TTC. Aucun coût caché au moment de la confirmation ou de la livraison.",
  },
  {
    icon: Banknote,
    title: "Règlement Facile (COD / Carte)",
    description:
      "Payez en espèces à la réception après vérification du produit, par carte CIB / Edahabia ou en plusieurs versements.",
  },
];

export function WhyChooseUsSection() {
  return (
    <section
      id="engagements"
      className="border-t border-slate-200/70 bg-[#F8FAFC] py-10"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-600">
            NOS ENGAGEMENTS
          </span>
          <h2 className="mt-1 text-xl font-extrabold tracking-tight text-[#0B1528] sm:text-2xl">
            Pourquoi Commander chez Électroménager Monde ?
          </h2>
          <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-500">
            Une expérience d&apos;achat fiable, transparente et adaptée aux besoins des foyers
            algériens.
          </p>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ADVANTAGES.map((adv) => {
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

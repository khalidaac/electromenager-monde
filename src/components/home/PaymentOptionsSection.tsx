import React from "react";
import { CheckCircle2 } from "lucide-react";

export function PaymentOptionsSection() {
  return (
    <section id="paiement" className="mx-auto max-w-6xl px-4 py-9 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-6">
        {/* Carte Gauche : Achat Normal */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-shadow hover:shadow-md sm:p-6">
          <div>
            <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-700">
              PAIEMENT COMPTANT
            </span>

            <h3 className="mt-4 text-2xl font-extrabold tracking-tight text-[#0B1528]">
              Achat Normal
            </h3>
            <p className="mt-1.5 text-sm text-slate-500">
              Réglez votre commande en une seule fois à la livraison ou par carte bancaire.
            </p>

            {/* Encadré mise en avant */}
            <div className="mt-6 rounded-2xl border border-slate-200/80 bg-slate-50 p-5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                MONTANT À LA COMMANDE
              </span>
              <div className="mt-1.5 flex flex-wrap items-baseline gap-2">
                <span className="text-2xl font-extrabold text-[#0B1528] sm:text-3xl">
                  100 % de la valeur
                </span>
                <span className="text-xs font-medium text-slate-500">au prix comptant</span>
              </div>
              <p className="mt-1.5 text-xs text-slate-500">
                Aucun dossier requis • Validation et préparation immédiates
              </p>
            </div>

            <ul className="mt-6 space-y-3.5">
              {[
                "Paiement à la livraison (espèces), BaridiMob, Edahabia ou Visa / PayPal (en € depuis l'étranger)",
                "Expédition prioritaire sous 24h à 48h partout en Algérie",
                "Facture officielle & garantie incluse (24 mois marques dispo en Algérie)",
                "Meilleur tarif garanti sans aucun frais supplémentaire",
              ].map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-slate-700">
                  <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-emerald-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Carte Droite : Achetez en plusieurs versements */}
        <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl bg-[#0B1528] p-5 text-white shadow-xl sm:p-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-emerald-500/15 blur-3xl"
          />

          <div className="relative">
            <span className="inline-flex items-center rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
              PAIEMENT FACILITÉ
            </span>

            <h3 className="mt-4 text-2xl font-extrabold tracking-tight text-white">
              Achetez en plusieurs versements
            </h3>
            <p className="mt-1.5 text-sm text-slate-300">
              Échelonnez le règlement de vos appareils sur plusieurs mensualités adaptées.
            </p>

            {/* Encadré mise en avant */}
            <div className="mt-6 rounded-2xl border border-white/15 bg-white/[0.06] p-5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                AVEC OU SANS APPORT INITIAL
              </span>
              <div className="mt-1.5 flex flex-wrap items-baseline gap-2">
                <span className="text-2xl font-extrabold text-emerald-400 sm:text-3xl">
                  Prix normal
                </span>
                <span className="text-xs font-medium text-slate-300">
                  échelonné de 3 à 12 mois
                </span>
              </div>
              <p className="mt-1.5 text-xs text-slate-300">
                Mensualités fixes transparentes • Étude rapide de votre demande
              </p>
            </div>

            <ul className="mt-6 space-y-3.5">
              {[
                "Dossier simplifié et réponse rapide sous 24 heures ouvrées",
                "Flexibilité de 3, 6 ou 12 mensualités selon votre budget",
                "Même garantie officielle (jusqu'à 24 mois selon la marque) et livraison sécurisée à domicile",
              ].map((item) => (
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

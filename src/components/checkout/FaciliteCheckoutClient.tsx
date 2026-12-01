"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  FileCheck2,
  Hash,
  Headphones,
  Hourglass,
  Lock,
  MapPin,
  MessageSquareText,
  Package,
  Phone,
  ShieldCheck,
  ShoppingCart,
  Truck,
  User,
  Wallet,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatPriceDA } from "@/data/catalog";
import {
  BARIDIMOB_OFFICIAL_ACCOUNT,
  DEFAULT_WILAYA,
  WILAYAS_ALGERIE,
} from "@/data/wilayas";
import { saveConfirmedOrder } from "@/data/orderConfirmation";
import {
  convertDAToEUR,
  formatPriceEURFromDA,
  validatePhoneOrInternational,
} from "@/data/currency";
import type { CartItem } from "@/types/ecommerce";

interface SubmittedFaciliteOrder {
  reference: string;
  dueDateLabel: string;
  fullName: string;
  phone: string;
  wilaya: string;
  commune: string;
  address: string;
  instructions: string;
  items: CartItem[];
  totalDA: number;
}

function getDeadlinePlus90DaysLabel(): string {
  const d = new Date();
  d.setDate(d.getDate() + 90);
  return d.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

export function FaciliteCheckoutClient() {
  const router = useRouter();
  const { cart, clearFormula } = useStore();

  const installmentItems = useMemo(
    () => cart.filter((item) => item.formula === 3),
    [cart]
  );
  const installmentCount = useMemo(
    () => installmentItems.reduce((sum, item) => sum + item.quantity, 0),
    [installmentItems]
  );
  const installmentTotalDA = useMemo(
    () => installmentItems.reduce((sum, item) => sum + item.product.priceDA * item.quantity, 0),
    [installmentItems]
  );

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [wilaya, setWilaya] = useState(DEFAULT_WILAYA);
  const [commune, setCommune] = useState("");
  const [address, setAddress] = useState("");
  const [instructions, setInstructions] = useState("");
  const [paymentCurrencyMode, setPaymentCurrencyMode] = useState<"local" | "international_eur">("local");
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedOrder] = useState<SubmittedFaciliteOrder | null>(null);

  const isEuroMode = paymentCurrencyMode === "international_eur";
  const displayPrice = (amountDA: number) =>
    isEuroMode ? formatPriceEURFromDA(amountDA) : formatPriceDA(amountDA);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (installmentItems.length === 0) {
      setFormError("Votre panier Formule 3 (Facilité 3 mois) est vide.");
      return;
    }

    if (!validatePhoneOrInternational(phone, isEuroMode)) {
      setFormError(
        isEuroMode
          ? "Veuillez saisir un numéro de téléphone valide (algérien ou international)."
          : "Veuillez saisir un numéro de téléphone algérien valide (ex : 0550 12 34 56)."
      );
      return;
    }

    const refSuffix = Date.now().toString().slice(-4);
    const year = new Date().getFullYear();
    saveConfirmedOrder({
      formula: 3,
      reference: `CMD-FAC-${year}-${refSuffix}`,
      createdAtISO: new Date().toISOString(),
      dueDateLabel: getDeadlinePlus90DaysLabel(),
      fullName: fullName.trim(),
      phone: phone.trim(),
      wilaya,
      commune: commune.trim(),
      address: address.trim(),
      instructions: instructions.trim(),
      currency: isEuroMode ? "EUR" : "DZD",
      totalEUR: isEuroMode ? convertDAToEUR(installmentTotalDA) : undefined,
      preferredInstallmentChannel: paymentCurrencyMode,
      items: installmentItems.map((item) => ({ ...item })),
      totalDA: installmentTotalDA,
    });

    clearFormula(3);
    router.push("/commande/confirmation");
  };

  const remainingOtherCount = useMemo(
    () => cart.filter((item) => item.formula !== 3).reduce((sum, i) => sum + i.quantity, 0),
    [cart]
  );

  return (
    <div className="bg-[#F8FAFC] min-h-[75vh]">
      {/* Bandeau titre blanc */}
      <div className="border-b border-slate-200/80 bg-white py-5">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-black tracking-tight text-[#0B1528] sm:text-3xl">
                Finaliser ma commande avec facilité
              </h1>
              <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                Formule 3 : par facilité
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Contenu principal */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {submittedOrder ? (
          /* Confirmation de dossier Facilité 3 mois */
          <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 space-y-6">
            <div className="flex flex-col items-center border-b border-slate-100 pb-6 text-center space-y-3">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <CheckCircle2 className="h-9 w-9" />
              </div>
              <span className="rounded-full bg-[#0B1528] px-3 py-1 text-[11px] font-extrabold tracking-wider text-white">
                DOSSIER {submittedOrder.reference}
              </span>
              <h2 className="text-2xl font-black text-[#0B1528]">
                Dossier Facilité 3 mois ouvert avec succès !
              </h2>
              <p className="max-w-xl text-sm text-slate-600">
                Merci <strong>{submittedOrder.fullName}</strong>. Votre référence est désormais
                étiquetée et conservée sous emballage scellé à votre nom jusqu&apos;au{" "}
                <strong>{submittedOrder.dueDateLabel}</strong> (J+90). Un conseiller vous contactera
                au <strong>{submittedOrder.phone}</strong>.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-4 space-y-1.5 text-xs">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  COORDONNÉES CLIENT &amp; LIVRAISON FUTURE
                </span>
                <p className="font-bold text-[#0B1528]">{submittedOrder.fullName}</p>
                <p className="text-slate-600">{submittedOrder.phone}</p>
                <p className="text-slate-700">
                  {submittedOrder.address}, {submittedOrder.commune}
                </p>
                <p className="font-semibold text-emerald-700">{submittedOrder.wilaya}</p>
                {submittedOrder.instructions && (
                  <p className="pt-1 text-[11px] italic text-slate-500">
                    Note : {submittedOrder.instructions}
                  </p>
                )}
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-4 space-y-2 text-xs">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  SUIVI DES VERSEMENTS LIBRES
                </span>
                <p className="font-bold text-emerald-700">
                  Total exigé aujourd&apos;hui : 0 DA (Zéro frais • 0% majoration)
                </p>
                <p className="font-bold text-[#0B1528]">
                  Reste à solder librement sous 90j : {formatPriceDA(submittedOrder.totalDA)}
                </p>
                <p className="text-[11px] text-slate-600">
                  Échéance maximale : <strong>{submittedOrder.dueDateLabel}</strong>
                </p>
                <p className="inline-flex items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800">
                  <Lock className="h-3.5 w-3.5 shrink-0" />
                  Statut : Réservé &amp; Scellé en entrepôt
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#0B1528]">
                  Appareils réservés ({submittedOrder.items.reduce((s, i) => s + i.quantity, 0)})
                </span>
                <span className="text-lg font-black text-emerald-700">
                  {formatPriceDA(submittedOrder.totalDA)}
                </span>
              </div>
              <ul className="divide-y divide-slate-100">
                {submittedOrder.items.map((item) => (
                  <li
                    key={item.product.id}
                    className="flex items-center justify-between gap-3 py-2 text-xs"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={item.product.image}
                        alt={item.product.name}
                        className="h-11 w-14 rounded-lg bg-slate-50 object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-bold text-[#0B1528]">{item.product.name}</p>
                        <p className="text-[11px] text-slate-500">
                          {item.product.brand} • Qté : {item.quantity}
                        </p>
                      </div>
                    </div>
                    <span className="font-extrabold text-[#0B1528] shrink-0">
                      {formatPriceDA(item.product.priceDA * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              {remainingOtherCount > 0 && (
                <Link
                  href="/panier"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0B1528] px-5 py-3 text-xs font-bold text-white hover:bg-slate-800"
                >
                  <span>
                    Finaliser mes autres formules ({remainingOtherCount} article
                    {remainingOtherCount > 1 ? "s" : ""})
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}
              <Link
                href="/categories"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-xs font-bold text-white hover:bg-emerald-700"
              >
                <span>Continuer mes achats</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-xs font-bold text-[#0B1528] hover:bg-slate-50"
              >
                <span>Retour à l&apos;accueil</span>
              </Link>
            </div>
          </div>
        ) : installmentItems.length === 0 ? (
          /* Panier Formule 3 vide */
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center shadow-2xs">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <ShoppingCart className="h-7 w-7" />
            </div>
            <h2 className="mt-4 text-xl font-extrabold text-[#0B1528]">
              Aucun article en Formule « Facilité 3 mois »
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
              Sélectionnez la <strong>Formule 3 : Facilité sur 3 mois</strong> sur une fiche
              produit ou changez la formule d&apos;un article directement dans votre panier.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/panier"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Voir mon panier</span>
              </Link>
              <Link
                href="/categories"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-bold text-[#0B1528] hover:bg-slate-50"
              >
                <span>Explorer le catalogue</span>
              </Link>
            </div>
          </div>
        ) : (
          /* Formulaire principal Facilité 3 mois */
          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start"
          >
            {/* Colonne Gauche : Étape 1, Étape 2, Suite confirmation & CTA */}
            <div className="lg:col-span-8 space-y-6">
              {/* BLOC 1 : Informations de livraison à domicile */}
              <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs">
                <div className="flex items-start gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0B1528] text-sm font-extrabold text-white">
                    1
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-lg font-extrabold text-[#0B1528]">
                        Informations de livraison à domicile
                      </h2>
                      <Truck className="h-4 w-4 text-emerald-600 shrink-0" />
                    </div>
                    <p className="text-xs text-slate-500">
                      Veuillez indiquer une adresse joignable pour l&apos;équipe logistique
                    </p>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="fac-fullname"
                      className="mb-1.5 block text-xs font-bold text-[#0B1528]"
                    >
                      Nom et Prénom <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="fac-fullname"
                        required
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Karim Benali"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3 pl-10 pr-3.5 text-sm font-medium text-[#0B1528] placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="fac-phone"
                      className="mb-1.5 block text-xs font-bold text-[#0B1528]"
                    >
                      Numéro de téléphone algérien <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="fac-phone"
                        required
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="0550 12 34 56"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3 pl-10 pr-3.5 text-sm font-medium text-[#0B1528] placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none"
                      />
                    </div>
                    <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-slate-500">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span>
                        Notre conseiller vous appellera sur ce numéro pour valider la livraison.
                      </span>
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="fac-wilaya"
                      className="mb-1.5 block text-xs font-bold text-[#0B1528]"
                    >
                      Wilaya de destination <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <select
                        id="fac-wilaya"
                        value={wilaya}
                        onChange={(e) => setWilaya(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3 pl-10 pr-8 text-sm font-medium text-[#0B1528] focus:border-emerald-600 focus:bg-white focus:outline-none"
                      >
                        {WILAYAS_ALGERIE.map((w) => (
                          <option key={w} value={w}>
                            {w}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="fac-commune"
                      className="mb-1.5 block text-xs font-bold text-[#0B1528]"
                    >
                      Commune / Ville <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Building2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="fac-commune"
                        required
                        type="text"
                        value={commune}
                        onChange={(e) => setCommune(e.target.value)}
                        placeholder="Bab Ezzouar"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3 pl-10 pr-3.5 text-sm font-medium text-[#0B1528] placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="fac-address"
                      className="mb-1.5 block text-xs font-bold text-[#0B1528]"
                    >
                      Adresse complète de livraison <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="fac-address"
                        required
                        type="text"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Cité 8 Mai 1945, Bâtiment C3, Apt 14 (Près du Centre Commercial)"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3 pl-10 pr-3.5 text-sm font-medium text-[#0B1528] placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="fac-instructions"
                      className="mb-1.5 block text-xs font-bold text-[#0B1528]"
                    >
                      Instructions complémentaires de livraison{" "}
                      <span className="font-medium text-slate-400">(Facultatif)</span>
                    </label>
                    <textarea
                      id="fac-instructions"
                      rows={3}
                      value={instructions}
                      onChange={(e) => setInstructions(e.target.value)}
                      placeholder="ex: Interphone en panne, me joindre par téléphone à l'arrivée. Présence après 16h30 souhaitée"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-3 text-sm font-medium text-[#0B1528] placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-emerald-200/80 bg-emerald-50/70 px-4 py-3 text-xs leading-relaxed text-slate-700">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <p>
                    <strong className="text-emerald-800">
                      Engagement Qualité 58 Wilayas :
                    </strong>{" "}
                    Livraison sécurisée avec déballage obligatoire et vérification de conformité
                    de l&apos;appareil avant remise ou paiement au transporteur certifié.
                  </p>
                </div>
              </section>

              {/* BLOC 2 : Fonctionnement de vos versements libres */}
              <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs space-y-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-sm font-extrabold text-white">
                      2
                    </span>
                    <div>
                      <h2 className="text-lg font-extrabold text-[#0B1528]">
                        Fonctionnement de vos versements libres
                      </h2>
                      <p className="text-xs text-slate-500">
                        Un mécanisme souple conçu selon vos propres disponibilités d&apos;argent
                      </p>
                    </div>
                  </div>
                  <Wallet className="h-5 w-5 shrink-0 text-emerald-600" />
                </div>

                {/* Bandeau vert Règle d'or */}
                <div className="flex flex-col gap-4 rounded-2xl bg-[#0B7A4B] p-5 text-white sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3.5">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white">
                      <Hourglass className="h-5 w-5" />
                    </span>
                    <div>
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-emerald-200">
                        RÈGLE D&apos;OR DU PAIEMENT
                      </span>
                      <p className="mt-0.5 text-base font-extrabold leading-snug sm:text-lg">
                        Vous avez jusqu&apos;à 3 mois (90 jours) pour payer la totalité de votre
                        produit.
                      </p>
                    </div>
                  </div>

                  <span className="self-start rounded-xl bg-white px-4 py-2 text-xs font-extrabold text-[#0B1528] shadow-xs sm:self-auto shrink-0">
                    Délai Max : 90 Jours
                  </span>
                </div>

                {/* 4 cartes fonctionnement + 5e carte pleine largeur */}
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-white">
                      <Wallet className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="text-xs font-extrabold text-[#0B1528]">
                        1. Versements 100% libres
                      </h3>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                        Vous choisissez librement le montant à chaque versement selon votre
                        capacité. Aucun montant minimal imposé par mois.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-white">
                      <Calendar className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="text-xs font-extrabold text-[#0B1528]">
                        2. Calendrier à votre rythme
                      </h3>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                        Vous êtes seul maître de la date de chacun de vos règlements dans la limite
                        globale de 3 mois calendaires.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700">
                      <ArrowLeftRight className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="text-xs font-extrabold text-[#0B1528]">
                        3. Modes de versement panachables
                      </h3>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                        Payez en Algérie par BaridiMob, carte Edahabia ou espèces en magasin — ou
                        depuis l&apos;étranger par Visa ou PayPal en Euros (€).
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700">
                      <Lock className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="text-xs font-extrabold text-[#0B1528]">
                        4. Conservation scellée en entrepôt
                      </h3>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                        Dès confirmation, votre produit est immédiatement réservé et stocké sous
                        emballage scellé d&apos;origine à votre nom dans notre entrepôt sécurisé.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 sm:col-span-2">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-white">
                      <Truck className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="text-xs font-extrabold text-[#0B1528]">
                        5. Remise ou livraison dès solde complet
                      </h3>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                        Une fois la somme de{" "}
                        <strong className="text-[#0B1528]">
                          {formatPriceDA(installmentTotalDA)}
                        </strong>{" "}
                        intégralement soldée, vous pouvez retirer immédiatement votre appareil au
                        point de retrait de votre choix ou demander une livraison à domicile avec déballage.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Sélecteur Algérie (DA) / Étranger (EUR €) */}
                <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 space-y-2">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#0B1528]">
                    Canal &amp; devise souhaités pour vos versements
                  </p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => setPaymentCurrencyMode("local")}
                      className={`rounded-xl border px-3 py-2 text-left text-xs font-bold transition-colors cursor-pointer ${
                        !isEuroMode
                          ? "border-emerald-600 bg-white text-emerald-800 shadow-2xs"
                          : "border-slate-200 bg-white/60 text-slate-600"
                      }`}
                    >
                      Algérie : BaridiMob / Edahabia / Espèces (DA)
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentCurrencyMode("international_eur")}
                      className={`rounded-xl border px-3 py-2 text-left text-xs font-bold transition-colors cursor-pointer ${
                        isEuroMode
                          ? "border-sky-600 bg-white text-sky-800 shadow-2xs"
                          : "border-slate-200 bg-white/60 text-slate-600"
                      }`}
                    >
                      Étranger : Visa / PayPal — Prix en Euros ({formatPriceEURFromDA(installmentTotalDA)})
                    </button>
                  </div>
                </div>

                {/* Bandeau bas Zéro contrainte cachée */}
                <div className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-600">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <p>
                    <strong className="text-[#0B1528]">Zéro contrainte cachée :</strong> Aucun
                    premier versement obligatoire aujourd&apos;hui pour engager l&apos;examen du
                    dossier. Aucun frais de dossier ni intérêt (0 DA de majoration, strict prix
                    normal catalogue garanti).
                  </p>
                </div>
              </section>

              {/* BLOC 3 : Ce qui se passe après votre confirmation */}
              <section className="rounded-2xl border border-slate-200/90 bg-slate-100/80 p-6 space-y-4">
                <div className="flex items-center gap-2 text-sm font-extrabold text-[#0B1528]">
                  <FileCheck2 className="h-4 w-4 text-emerald-600" />
                  <h2>Ce qui se passe après votre confirmation</h2>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div className="rounded-xl border border-slate-200/70 bg-white p-4">
                    <div className="flex items-center gap-2 text-xs font-extrabold text-[#0B1528]">
                      <Hash className="h-3.5 w-3.5 text-emerald-600" />
                      <span>Numéro de Commande Unique</span>
                    </div>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500">
                      Génération immédiate de votre identifiant{" "}
                      <strong className="text-[#0B1528]">CMD-FAC-2026-XXXX</strong> envoyé par SMS.
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200/70 bg-white p-4">
                    <div className="flex items-center gap-2 text-xs font-extrabold text-[#0B1528]">
                      <Calendar className="h-3.5 w-3.5 text-emerald-600" />
                      <span>Ouverture du Dossier à J+90</span>
                    </div>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500">
                      Votre date d&apos;échéance est calculée et programmée à 90 jours calendaires
                      dès aujourd&apos;hui.
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200/70 bg-white p-4">
                    <div className="flex items-center gap-2 text-xs font-extrabold text-[#0B1528]">
                      <Lock className="h-3.5 w-3.5 text-emerald-600" />
                      <span>Statut : Réservé &amp; Scellé</span>
                    </div>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500">
                      Votre référence quitte le stock vendable et est étiquetée avec votre nom dans
                      notre zone sécurisée.
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200/70 bg-white p-4">
                    <div className="flex items-center gap-2 text-xs font-extrabold text-[#0B1528]">
                      <Wallet className="h-3.5 w-3.5 text-emerald-600" />
                      <span>Solde Initial : 0 DA versé</span>
                    </div>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500">
                      Total versé 0 DA • Reste à payer{" "}
                      <strong className="text-[#0B1528]">
                        {formatPriceDA(installmentTotalDA)}
                      </strong>
                      . Reçu officiel émis à chaque versement ultérieur.
                    </p>
                  </div>
                </div>
              </section>

              {/* Erreur validation & Bouton principal */}
              <div className="space-y-3">
                {formError && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
                    {formError}
                  </div>
                )}

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-[#0B7A4B] px-6 py-4 text-sm font-extrabold uppercase tracking-wide text-white shadow-sm transition-colors hover:bg-[#09643D] sm:text-base cursor-pointer"
                >
                  <span>
                    CONFIRMER MA COMMANDE ({displayPrice(installmentTotalDA)})
                  </span>
                  <ArrowRight className="h-5 w-5 shrink-0" />
                </button>
              </div>
            </div>

            {/* Colonne Droite : Mon Panier + Engagements Showroom */}
            <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-6">
              <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
                  <h2 className="text-lg font-extrabold text-[#0B1528]">Mon Panier</h2>
                  <span className="rounded-full bg-emerald-700 px-3 py-1 text-[11px] font-bold text-white">
                    {installmentCount} appareil{installmentCount > 1 ? "s" : ""}
                  </span>
                </div>

                {/* Liste des produits Formule 3 */}
                <div className="divide-y divide-slate-100">
                  {installmentItems.map((item) => (
                    <div
                      key={`${item.product.id}-${item.selectedColor ?? ""}`}
                      className="flex items-start gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-slate-100 bg-[#F4F7FA]">
                        <img
                          src={item.product.image}
                          alt={item.product.name}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="block truncate font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                          {item.product.brand} • RÉF. {item.product.id.toUpperCase()}
                          {item.selectedColor ? ` • ${item.selectedColor}` : ""}
                        </span>
                        <Link
                          href={`/produits/${item.product.slug}`}
                          className="mt-0.5 line-clamp-2 text-xs font-extrabold text-[#0B1528] hover:text-emerald-700"
                        >
                          {item.product.name}
                        </Link>
                        <p className="mt-0.5 text-[10px] text-slate-400">
                          Qté : {item.quantity} •{" "}
                          {formatPriceDA(item.product.priceDA * item.quantity)}
                        </p>
                        <p className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                          <span>Produit concerné — Réservé à votre nom</span>
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Formule choisie */}
                <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200/80 bg-emerald-50/70 px-3.5 py-2.5 text-[11px]">
                  <span className="flex items-center gap-1.5 font-semibold text-slate-600">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    <span>Formule choisie :</span>
                  </span>
                  <span className="font-extrabold text-[#0B1528] text-right">
                    Facilité 3 Mois (Versements Libres)
                  </span>
                </div>

                {/* Lignes de prix */}
                <div className="space-y-2 border-t border-slate-100 pt-4 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">Prix normal catalogue :</span>
                    <span className="font-bold text-[#0B1528]">
                      {formatPriceDA(installmentTotalDA)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">Frais de dossier (Formule 3) :</span>
                    <span className="font-bold text-emerald-700">0 DA (0%)</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">Majoration / Intérêt :</span>
                    <span className="font-bold text-emerald-700">0 DA (+0%)</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">Délai contractuel :</span>
                    <span className="font-bold text-[#0B1528]">3 Mois (90 Jours)</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">Frais de conservation &amp; scellage :</span>
                    <span className="font-bold text-emerald-700">Gratuit</span>
                  </div>
                </div>

                {/* PRIX TOTAL À PAYER */}
                <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <span className="block text-xs font-extrabold uppercase tracking-wider text-slate-600">
                        PRIX TOTAL À PAYER :
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {isEuroMode
                          ? `Équivalent : ${formatPriceDA(installmentTotalDA)}`
                          : `Depuis l'étranger : ${formatPriceEURFromDA(installmentTotalDA)}`}
                      </span>
                    </div>
                    <span className="text-2xl font-black tracking-tight text-emerald-700">
                      {displayPrice(installmentTotalDA)}
                    </span>
                  </div>

                  <div className="space-y-1.5 rounded-lg border border-slate-200/70 bg-white p-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Total exigé aujourd&apos;hui :</span>
                      <span className="font-extrabold text-emerald-700">
                        {isEuroMode ? "0,00 €" : "0 DA"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Reste à solder sous 3 mois :</span>
                      <span className="font-extrabold text-[#0B1528]">
                        {displayPrice(installmentTotalDA)}
                      </span>
                    </div>
                  </div>
                </div>

                <Link
                  href="/panier"
                  className="block text-center text-xs font-bold text-slate-500 hover:text-emerald-700 transition-colors"
                >
                  Retour au panier
                </Link>
              </div>

              {/* Bloc Engagements */}
              <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs space-y-3 text-xs text-slate-600">
                <div className="flex items-center gap-2.5">
                  <Package className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>Produit conservé sous emballage scellé neuf</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>
                    Garantie officielle jusqu&apos;à 24 mois selon la marque (marques dispo en
                    Algérie)
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <MessageSquareText className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>Suivi de vos versements par SMS et reçu détaillé à chaque paiement</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Headphones className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>
                    Service client en direct :{" "}
                    <strong className="text-[#0B1528]">
                      {BARIDIMOB_OFFICIAL_ACCOUNT.whatsappDisplay}
                    </strong>
                  </span>
                </div>
              </div>
            </aside>
          </form>
        )}
      </div>
    </div>
  );
}

"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Headphones,
  Info,
  Lock,
  MapPin,
  MessageCircle,
  PackageCheck,
  Phone,
  ShieldCheck,
  ShoppingCart,
  Truck,
  User,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatPriceDA } from "@/data/catalog";
import {
  BARIDIMOB_OFFICIAL_ACCOUNT,
  DEFAULT_WILAYA,
  WILAYAS_ALGERIE,
  computeAdvanceDeposit,
  formatWilayaShort,
} from "@/data/wilayas";
import {
  saveConfirmedOrder,
  type EdahabiaPayerInfo,
  type PaypalPayerInfo,
  type VisaPayerInfo,
} from "@/data/orderConfirmation";
import {
  convertDAToEUR,
  formatPriceEURFromDA,
  isEuroPaymentMethod,
  validatePhoneOrInternational,
} from "@/data/currency";
import {
  BaridiMobSenderFields,
  type BaridiMobPayerInfo,
  validateBaridiMobPayerInfo,
} from "./BaridiMobSenderFields";
import {
  EdahabiaFields,
  PaypalFields,
  VisaFields,
  validateEdahabiaPayerInfo,
  validatePaypalPayerInfo,
  validateVisaPayerInfo,
} from "./InternationalPaymentFields";
import type { CartItem } from "@/types/ecommerce";

type AdvancePaymentMethod = "baridimob" | "edahabia" | "visa" | "paypal";
type BalanceMethod = "cod_cash" | "cod_baridimob" | "cod_edahabia" | "cod_visa" | "cod_paypal";

interface SubmittedAdvanceOrder {
  reference: string;
  fullName: string;
  phone: string;
  wilaya: string;
  commune: string;
  address: string;
  instructions: string;
  baridimobRef: string;
  balanceMethod: BalanceMethod;
  items: CartItem[];
  totalDA: number;
  advanceDA: number;
  restDA: number;
}

export function AdvanceCheckoutClient() {
  const router = useRouter();
  const { cart, clearFormula } = useStore();

  const advanceItems = useMemo(() => cart.filter((item) => item.formula === 2), [cart]);
  const advanceCount = useMemo(
    () => advanceItems.reduce((sum, item) => sum + item.quantity, 0),
    [advanceItems]
  );
  const advanceTotalDA = useMemo(
    () => advanceItems.reduce((sum, item) => sum + item.product.priceDA * item.quantity, 0),
    [advanceItems]
  );
  const suggestedAdvanceDA = useMemo(
    () => advanceItems.reduce((sum, item) => sum + computeAdvanceDeposit(item), 0),
    [advanceItems]
  );

  const [customAdvanceInput, setCustomAdvanceInput] = useState<string>("");

  useEffect(() => {
    if (advanceTotalDA > 0 && customAdvanceInput === "") {
      setCustomAdvanceInput(String(Math.min(advanceTotalDA, suggestedAdvanceDA || 10000)));
    }
  }, [advanceTotalDA, suggestedAdvanceDA, customAdvanceInput]);

  const parsedAdvanceDA = Math.round(
    Number(customAdvanceInput.replace(/\s+/g, "")) || 0
  );
  const advanceDepositTotalDA = Math.max(0, Math.min(advanceTotalDA, parsedAdvanceDA));
  const advanceRestTotalDA = Math.max(0, advanceTotalDA - advanceDepositTotalDA);

  const dueDateLabel = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 90);
    return d.toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  }, []);

  const advancePercent = useMemo(() => {
    if (advanceTotalDA <= 0) return 0;
    return Math.round((advanceDepositTotalDA / advanceTotalDA) * 1000) / 10;
  }, [advanceDepositTotalDA, advanceTotalDA]);
  const restPercent = Math.max(0, Math.round((100 - advancePercent) * 10) / 10);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [wilaya, setWilaya] = useState(DEFAULT_WILAYA);
  const [commune, setCommune] = useState("");
  const [address, setAddress] = useState("");
  const [instructions, setInstructions] = useState("");
  const [advanceMethod, setAdvanceMethod] = useState<AdvancePaymentMethod>("baridimob");
  const [baridimobPayer, setBaridimobPayer] = useState<BaridiMobPayerInfo>({
    senderRip: "",
    senderAccountName: "",
    senderPhone: "",
    transactionRef: "",
  });
  const [edahabiaPayer, setEdahabiaPayer] = useState<EdahabiaPayerInfo>({
    cardNumber: "",
    holderName: "",
    phone: "",
    transactionRef: "",
  });
  const [visaPayer, setVisaPayer] = useState<VisaPayerInfo>({
    cardNumber: "",
    holderName: "",
    expiry: "",
    cvv: "",
    email: "",
  });
  const [paypalPayer, setPaypalPayer] = useState<PaypalPayerInfo>({
    paypalEmail: "",
    holderName: "",
    transactionRef: "",
  });
  const [balanceMethod, setBalanceMethod] = useState<BalanceMethod>("cod_cash");

  const [formError, setFormError] = useState<string | null>(null);
  const [submittedOrder] = useState<SubmittedAdvanceOrder | null>(null);

  const isEuroMode = isEuroPaymentMethod(advanceMethod);
  const isBalanceEuroMode =
    balanceMethod === "cod_visa" || balanceMethod === "cod_paypal";
  const anyEuroMode = isEuroMode || isBalanceEuroMode;
  const displayPrice = (amountDA: number) =>
    isEuroMode ? formatPriceEURFromDA(amountDA) : formatPriceDA(amountDA);
  const displayRestPrice = (amountDA: number) =>
    anyEuroMode ? formatPriceEURFromDA(amountDA) : formatPriceDA(amountDA);

  const wilayaShort = useMemo(() => formatWilayaShort(wilaya), [wilaya]);

  const isDeliveryReady = Boolean(
    fullName.trim() && phone.trim() && commune.trim() && address.trim()
  );
  const isAdvanceProofReady =
    advanceMethod === "baridimob"
      ? Boolean(
          baridimobPayer.senderRip.trim() &&
            baridimobPayer.senderAccountName.trim() &&
            baridimobPayer.senderPhone.trim()
        )
      : advanceMethod === "edahabia"
        ? Boolean(edahabiaPayer.cardNumber.trim() && edahabiaPayer.holderName.trim())
        : advanceMethod === "visa"
          ? Boolean(visaPayer.cardNumber.trim() && visaPayer.holderName.trim())
          : Boolean(paypalPayer.paypalEmail.trim() && paypalPayer.holderName.trim());

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (advanceItems.length === 0) {
      setFormError("Votre panier Formule 2 (Avance) est vide.");
      return;
    }

    if (parsedAdvanceDA <= 0 || parsedAdvanceDA > advanceTotalDA) {
      setFormError(
        `Veuillez saisir le montant d'avance initial de votre choix (entre 1 DA et ${formatPriceDA(advanceTotalDA)}).`
      );
      return;
    }

    if (!validatePhoneOrInternational(phone, anyEuroMode)) {
      setFormError(
        anyEuroMode
          ? "Veuillez saisir un numéro de téléphone valide (algérien ou international)."
          : "Veuillez saisir un numéro de téléphone algérien valide (ex : 0550 12 34 56)."
      );
      return;
    }

    if (advanceMethod === "baridimob") {
      const baridiErr = validateBaridiMobPayerInfo(baridimobPayer);
      if (baridiErr) {
        setFormError(baridiErr);
        return;
      }
    } else if (advanceMethod === "edahabia") {
      const edhErr = validateEdahabiaPayerInfo(edahabiaPayer);
      if (edhErr) {
        setFormError(edhErr);
        return;
      }
    } else if (advanceMethod === "visa") {
      const visaErr = validateVisaPayerInfo(visaPayer);
      if (visaErr) {
        setFormError(visaErr);
        return;
      }
    } else if (advanceMethod === "paypal") {
      const ppErr = validatePaypalPayerInfo(paypalPayer);
      if (ppErr) {
        setFormError(ppErr);
        return;
      }
    }

    const refSuffix = Date.now().toString().slice(-4);
    const year = new Date().getFullYear();

    saveConfirmedOrder({
      formula: 2,
      reference: `CMD-AV-${year}-${refSuffix}`,
      createdAtISO: new Date().toISOString(),
      fullName: fullName.trim(),
      phone: phone.trim(),
      wilaya,
      commune: commune.trim(),
      address: address.trim(),
      instructions: instructions.trim(),
      advancePaymentMethod: advanceMethod,
      currency: anyEuroMode ? "EUR" : "DZD",
      totalEUR: anyEuroMode ? convertDAToEUR(advanceTotalDA) : undefined,
      advanceEUR: anyEuroMode ? convertDAToEUR(advanceDepositTotalDA) : undefined,
      restEUR: anyEuroMode ? convertDAToEUR(advanceRestTotalDA) : undefined,
      baridimobRef:
        advanceMethod === "baridimob"
          ? baridimobPayer.transactionRef.trim()
          : advanceMethod === "edahabia"
            ? edahabiaPayer.transactionRef.trim()
            : advanceMethod === "paypal"
              ? paypalPayer.transactionRef.trim()
              : "",
      baridimobPayer:
        advanceMethod === "baridimob"
          ? {
              senderRip: baridimobPayer.senderRip.trim(),
              senderAccountName: baridimobPayer.senderAccountName.trim(),
              senderPhone: baridimobPayer.senderPhone.trim(),
              transactionRef: baridimobPayer.transactionRef.trim(),
            }
          : undefined,
      edahabiaPayer:
        advanceMethod === "edahabia"
          ? {
              cardLast4: edahabiaPayer.cardNumber.replace(/\s+/g, "").slice(-4),
              holderName: edahabiaPayer.holderName.trim(),
              phone: edahabiaPayer.phone.trim(),
              transactionRef: edahabiaPayer.transactionRef.trim(),
            }
          : undefined,
      internationalPayer:
        advanceMethod === "visa"
          ? {
              method: "visa",
              holderName: visaPayer.holderName.trim(),
              email: visaPayer.email.trim(),
              cardLast4: visaPayer.cardNumber.replace(/\s+/g, "").slice(-4),
            }
          : advanceMethod === "paypal"
            ? {
                method: "paypal",
                holderName: paypalPayer.holderName.trim(),
                email: paypalPayer.paypalEmail.trim(),
                transactionRef: paypalPayer.transactionRef.trim(),
              }
            : undefined,
      receiptFileName: null,
      balanceMethod,
      dueDateLabel,
      items: advanceItems.map((item) => ({ ...item })),
      totalDA: advanceTotalDA,
      advanceDA: advanceDepositTotalDA,
      restDA: advanceRestTotalDA,
    });

    clearFormula(2);
    router.push("/commande/confirmation");
  };

  const remainingOtherCount = useMemo(
    () => cart.filter((item) => item.formula !== 2).reduce((sum, i) => sum + i.quantity, 0),
    [cart]
  );

  const selectionSummaryLabel = useMemo(() => {
    if (advanceItems.length === 0) return "";
    if (advanceItems.length === 1) {
      return `${advanceItems[0].product.name} (Total : ${formatPriceDA(advanceTotalDA)})`;
    }
    return `${advanceCount} appareils sélectionnés (Total : ${formatPriceDA(advanceTotalDA)})`;
  }, [advanceCount, advanceItems, advanceTotalDA]);

  return (
    <div className="bg-[#F8FAFC] min-h-[75vh]">
      {/* Bandeau titre blanc + indicateur d'étapes amélioré */}
      <div className="border-b border-slate-200/80 bg-white py-5">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-black tracking-tight text-[#0B1528] sm:text-3xl">
                Finaliser ma commande avec Avance
              </h1>
              <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                Formule 2 • Réservation avec Avance
              </span>
            </div>
          </div>

          {/* Mini barre de progression des 2 étapes */}
          {!submittedOrder && advanceItems.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-semibold">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 border ${
                  isDeliveryReady
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-slate-200 bg-slate-50 text-[#0B1528]"
                }`}
              >
                {isDeliveryReady ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#0B1528] text-[10px] font-bold text-white">
                    1
                  </span>
                )}
                <span>Coordonnées &amp; livraison</span>
              </span>
              <span className="text-slate-300">→</span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 border ${
                  isAdvanceProofReady
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-slate-200 bg-slate-50 text-slate-600"
                }`}
              >
                {isAdvanceProofReady ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-600 text-[10px] font-bold text-white">
                    2
                  </span>
                )}
                <span>
                  Avance libre ({displayPrice(advanceDepositTotalDA)})
                </span>
              </span>
              <span className="text-slate-300">→</span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50/60 px-3 py-1 text-emerald-800">
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-600 text-[10px] font-bold text-white">
                  3
                </span>
                <span>Reste sous 3 mois ({displayRestPrice(advanceRestTotalDA)})</span>
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Contenu principal */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {submittedOrder ? (
          /* Confirmation de commande avec Avance */
          <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 space-y-6">
            <div className="flex flex-col items-center border-b border-slate-100 pb-6 text-center space-y-3">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <CheckCircle2 className="h-9 w-9" />
              </div>
              <span className="rounded-full bg-[#0B1528] px-3 py-1 text-[11px] font-extrabold tracking-wider text-white">
                RÉSERVATION N° {submittedOrder.reference}
              </span>
              <h2 className="text-2xl font-black text-[#0B1528]">
                Commande avec Avance transmise avec succès !
              </h2>
              <p className="max-w-xl text-sm text-slate-600">
                Merci <strong>{submittedOrder.fullName}</strong>. Notre service financier vérifie
                votre avance de <strong>{formatPriceDA(submittedOrder.advanceDA)}</strong> et un
                conseiller vous contactera au <strong>{submittedOrder.phone}</strong> pour confirmer
                l&apos;expédition.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-4 space-y-1.5 text-xs">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  LIVRAISON À DOMICILE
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
                  RÉGLEMENT AVANCE &amp; SOLDE
                </span>
                <p className="font-bold text-emerald-700">
                  Avance BaridiMob : {formatPriceDA(submittedOrder.advanceDA)}
                </p>
                <p className="font-bold text-[#0B1528]">
                  Reste à la livraison : {formatPriceDA(submittedOrder.restDA)} (
                  {submittedOrder.balanceMethod === "cod_cash"
                    ? "Espèces au livreur"
                    : "BaridiMob devant le livreur"}
                  )
                </p>
                {submittedOrder.baridimobRef && (
                  <p className="text-[11px] text-slate-600">
                    Réf. transaction : <strong>{submittedOrder.baridimobRef}</strong>
                  </p>
                )}
                <p className="inline-flex items-center gap-1.5 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
                  <Info className="h-3.5 w-3.5 shrink-0" />
                  Statut : En attente de validation de l&apos;avance
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#0B1528]">
                  Articles réservés ({submittedOrder.items.reduce((s, i) => s + i.quantity, 0)})
                </span>
                <span className="text-lg font-black text-[#0B1528]">
                  Total : {formatPriceDA(submittedOrder.totalDA)}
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
        ) : advanceItems.length === 0 ? (
          /* Panier Formule 2 vide */
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center shadow-2xs">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <ShoppingCart className="h-7 w-7" />
            </div>
            <h2 className="mt-4 text-xl font-extrabold text-[#0B1528]">
              Aucun article en Formule « Achat avec Avance »
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
              Sélectionnez la <strong>Formule 2 : Achat avec Avance</strong> sur une fiche produit
              ou basculez un article directement depuis votre panier.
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
          /* Formulaire principal */
          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start"
          >
            {/* Colonne Gauche : Étapes 1, 2, 3 + Bouton */}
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
                      htmlFor="av-fullname"
                      className="mb-1.5 block text-xs font-bold text-[#0B1528]"
                    >
                      Nom et Prénom <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="av-fullname"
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
                      htmlFor="av-phone"
                      className="mb-1.5 block text-xs font-bold text-[#0B1528]"
                    >
                      {anyEuroMode
                        ? "Téléphone (algérien ou international)"
                        : "Numéro de téléphone algérien"}{" "}
                      <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="av-phone"
                        required
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder={anyEuroMode ? "+33 6 12 34 56 78 ou 0550 12 34 56" : "0550 12 34 56"}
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
                      htmlFor="av-wilaya"
                      className="mb-1.5 block text-xs font-bold text-[#0B1528]"
                    >
                      Wilaya de destination <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <select
                        id="av-wilaya"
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
                      htmlFor="av-commune"
                      className="mb-1.5 block text-xs font-bold text-[#0B1528]"
                    >
                      Commune / Ville <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Building2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="av-commune"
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
                      htmlFor="av-address"
                      className="mb-1.5 block text-xs font-bold text-[#0B1528]"
                    >
                      Adresse complète de livraison <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="av-address"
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
                      htmlFor="av-instructions"
                      className="mb-1.5 block text-xs font-bold text-[#0B1528]"
                    >
                      Instructions complémentaires de livraison{" "}
                      <span className="font-medium text-slate-400">(Facultatif)</span>
                    </label>
                    <textarea
                      id="av-instructions"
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
                    de l&apos;appareil dès réception.
                  </p>
                </div>
              </section>

              {/* BLOC 2 : Règlement de l'avance libre */}
              <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0B1528] text-sm font-extrabold text-white">
                      2
                    </span>
                    <div>
                      <h2 className="text-lg font-extrabold text-[#0B1528]">
                        Montant de votre avance initiale (Libre)
                      </h2>
                      <p className="text-xs text-slate-500">
                        Aucun montant exigé au début : donnez ce que vous voulez, l&apos;essentiel
                        est de solder le reste en 3 mois maximum
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-extrabold text-emerald-700 shrink-0">
                    Avance : {displayPrice(advanceDepositTotalDA)}
                  </span>
                </div>

                {/* Encadré montant libre + choix rapide */}
                <div className="rounded-2xl border border-emerald-200/80 bg-gradient-to-r from-emerald-50/80 to-emerald-50/40 p-5 space-y-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                        <Calendar className="h-3.5 w-3.5" />
                        AVANCE LIBRE • SOLDE SOUS 3 MOIS (JUSQU&apos;AU {dueDateLabel.toUpperCase()})
                      </span>
                      <p className="mt-1 text-3xl font-black tracking-tight text-emerald-700">
                        {displayPrice(advanceDepositTotalDA)}
                      </p>
                      <p className="mt-0.5 text-[11px] font-semibold text-slate-500">
                        {isEuroMode
                          ? `Équivalent : ${formatPriceDA(advanceDepositTotalDA)}`
                          : `Équivalent en € : ${formatPriceEURFromDA(advanceDepositTotalDA)}`}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-end shrink-0">
                      <span className="inline-block rounded-lg border border-emerald-200 bg-white px-3 py-1 text-[11px] font-bold text-emerald-700 shadow-2xs">
                        Montant au choix (sans minimum imposé)
                      </span>
                      <span className="inline-block rounded-lg border border-slate-200 bg-white px-3 py-1 text-[11px] font-semibold text-slate-600">
                        Délai max : 3 mois • 0% d&apos;intérêt
                      </span>
                    </div>
                  </div>

                  {/* Saisie libre de l'avance */}
                  <div className="rounded-xl border border-emerald-200/80 bg-white p-4 space-y-3">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <label
                        htmlFor="av-custom-amount"
                        className="text-xs font-extrabold text-[#0B1528]"
                      >
                        Combien souhaitez-vous donner au début (en DA) ?
                      </label>
                      <div className="relative w-full sm:w-56">
                        <input
                          id="av-custom-amount"
                          type="number"
                          min={1}
                          max={advanceTotalDA}
                          step={500}
                          value={customAdvanceInput}
                          onChange={(e) => setCustomAdvanceInput(e.target.value)}
                          className="w-full rounded-xl border border-emerald-300 bg-emerald-50/30 py-2.5 pl-3.5 pr-12 text-sm font-extrabold text-[#0B1528] focus:border-emerald-600 focus:bg-white focus:outline-none"
                        />
                        <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-extrabold text-emerald-700">
                          DA
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="font-semibold text-slate-500">Suggestions rapides :</span>
                      {[
                        { label: "5 000 DA", val: 5000 },
                        { label: "10 000 DA", val: 10000 },
                        { label: "20 000 DA", val: 20000 },
                        { label: "25 %", val: Math.round((advanceTotalDA * 0.25) / 500) * 500 },
                        { label: "50 %", val: Math.round((advanceTotalDA * 0.5) / 500) * 500 },
                      ]
                        .filter((opt) => opt.val > 0 && opt.val <= advanceTotalDA)
                        .map((opt) => (
                          <button
                            key={opt.label}
                            type="button"
                            onClick={() => setCustomAdvanceInput(String(opt.val))}
                            className={`rounded-lg border px-2.5 py-1 font-bold transition-colors cursor-pointer ${
                              parsedAdvanceDA === opt.val
                                ? "border-emerald-600 bg-emerald-600 text-white"
                                : "border-slate-200 bg-slate-50 text-[#0B1528] hover:border-emerald-400"
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                    </div>

                    <p className="text-[11px] leading-relaxed text-slate-500">
                      Pour votre sélection (<strong>{selectionSummaryLabel}</strong>) : il restera{" "}
                      <strong className="text-[#0B1528]">
                        {displayRestPrice(advanceRestTotalDA)}
                      </strong>{" "}
                      à finir de payer librement dans un délai maximum de{" "}
                      <strong className="text-emerald-700">3 mois ({dueDateLabel})</strong>.
                    </p>
                  </div>
                </div>

                {/* Sélecteur des 4 moyens de paiement de l'avance */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setAdvanceMethod("baridimob")}
                    className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                      advanceMethod === "baridimob"
                        ? "border-2 border-emerald-600 bg-emerald-50/40"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <img
                        src="/images/baridimob.jpg"
                        alt="BaridiMob / CCP"
                        className="h-9 w-9 shrink-0 rounded-lg border border-slate-200 bg-white object-contain p-0.5"
                      />
                      <div>
                        <p className="text-xs font-extrabold text-[#0B1528]">BaridiMob / CCP</p>
                        <p className="text-[11px] text-slate-500">
                          Algérie • {formatPriceDA(advanceDepositTotalDA)}
                        </p>
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAdvanceMethod("edahabia")}
                    className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                      advanceMethod === "edahabia"
                        ? "border-2 border-amber-500 bg-amber-50/40"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <img
                        src="/images/cib-edahabia.png"
                        alt="Carte Edahabia"
                        className="h-9 w-9 shrink-0 rounded-lg border border-slate-200 bg-white object-contain p-0.5"
                      />
                      <div>
                        <p className="text-xs font-extrabold text-[#0B1528]">Carte Edahabia</p>
                        <p className="text-[11px] text-slate-500">
                          Algérie Poste • {formatPriceDA(advanceDepositTotalDA)}
                        </p>
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAdvanceMethod("visa")}
                    className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                      advanceMethod === "visa"
                        ? "border-2 border-sky-600 bg-sky-50/40"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <img
                        src="/images/visa.png"
                        alt="Carte Visa"
                        className="h-9 w-9 shrink-0 rounded-lg border border-slate-200 bg-white object-contain p-0.5"
                      />
                      <div>
                        <p className="text-xs font-extrabold text-[#0B1528]">Visa (Étranger)</p>
                        <p className="text-[11px] font-bold text-sky-700">
                          En Euros • {formatPriceEURFromDA(advanceDepositTotalDA)}
                        </p>
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAdvanceMethod("paypal")}
                    className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                      advanceMethod === "paypal"
                        ? "border-2 border-indigo-600 bg-indigo-50/40"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <img
                        src="/images/paypal.png"
                        alt="PayPal"
                        className="h-9 w-9 shrink-0 rounded-lg border border-slate-200 bg-white object-contain p-1"
                      />
                      <div>
                        <p className="text-xs font-extrabold text-[#0B1528]">PayPal (Étranger)</p>
                        <p className="text-[11px] font-bold text-indigo-700">
                          En Euros • {formatPriceEURFromDA(advanceDepositTotalDA)}
                        </p>
                      </div>
                    </div>
                  </button>
                </div>

                {/* Champs spécifiques au mode d'avance choisi */}
                <div className="space-y-4">
                  {advanceMethod === "baridimob" && (
                    <BaridiMobSenderFields
                      value={baridimobPayer}
                      onChange={setBaridimobPayer}
                      required
                      fallbackName={fullName}
                      fallbackPhone={phone}
                      idPrefix="av-bm"
                    />
                  )}
                  {advanceMethod === "edahabia" && (
                    <EdahabiaFields
                      value={edahabiaPayer}
                      onChange={setEdahabiaPayer}
                      required
                      fallbackName={fullName}
                      fallbackPhone={phone}
                      idPrefix="av-edh"
                    />
                  )}
                  {advanceMethod === "visa" && (
                    <VisaFields
                      value={visaPayer}
                      onChange={setVisaPayer}
                      amountDA={advanceDepositTotalDA}
                      required
                      fallbackName={fullName}
                      idPrefix="av-visa"
                    />
                  )}
                  {advanceMethod === "paypal" && (
                    <PaypalFields
                      value={paypalPayer}
                      onChange={setPaypalPayer}
                      amountDA={advanceDepositTotalDA}
                      required
                      fallbackName={fullName}
                      idPrefix="av-pp"
                    />
                  )}

                  {/* Bandeau assistance & validation */}
                  <div className="flex flex-col gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/80 px-4 py-3 text-xs sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-2 text-slate-600">
                      <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
                      <span>
                        Validation rapide par notre service financier • Assistance WhatsApp au{" "}
                        <strong className="text-[#0B1528]">
                          {BARIDIMOB_OFFICIAL_ACCOUNT.whatsappDisplay}
                        </strong>
                      </span>
                    </div>
                    <a
                      href={BARIDIMOB_OFFICIAL_ACCOUNT.whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-extrabold text-emerald-700 hover:underline shrink-0"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>Assistance WhatsApp →</span>
                    </a>
                  </div>
                </div>
              </section>

              {/* BLOC 3 : Modalité de règlement du reste à payer */}
              <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0B1528] text-sm font-extrabold text-white">
                      3
                    </span>
                    <div>
                      <h2 className="text-lg font-extrabold text-[#0B1528]">
                        Modalité de règlement du reste à payer (sous 3 mois)
                      </h2>
                      <p className="text-xs text-slate-500">
                        Réglez le reste à votre rythme jusqu&apos;au {dueDateLabel} (3 mois max) ou à la livraison
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-extrabold text-[#0B1528] shrink-0">
                    Reste : {displayRestPrice(advanceRestTotalDA)}
                  </span>
                </div>

                <div className="space-y-3">
                  {/* Option 1 : Espèces au livreur */}
                  <div
                    role="radio"
                    aria-checked={balanceMethod === "cod_cash"}
                    tabIndex={0}
                    onClick={() => setBalanceMethod("cod_cash")}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setBalanceMethod("cod_cash");
                      }
                    }}
                    className={`rounded-2xl p-4 transition-all cursor-pointer ${
                      balanceMethod === "cod_cash"
                        ? "border-2 border-emerald-600 bg-emerald-50/25 shadow-2xs"
                        : "border border-slate-200 bg-slate-50/40 hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                          balanceMethod === "cod_cash"
                            ? "border-blue-600 bg-blue-600"
                            : "border-slate-300 bg-white"
                        }`}
                      >
                        {balanceMethod === "cod_cash" && (
                          <span className="h-1.5 w-1.5 rounded-full bg-white" />
                        )}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <Banknote className="h-4 w-4 text-emerald-600 shrink-0" />
                            <h3 className="text-sm font-extrabold text-[#0B1528]">
                              Espèces au livreur (Main à main)
                            </h3>
                          </div>
                          <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                            Option la plus populaire
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                          Règlement de{" "}
                          <strong className="text-[#0B1528]">
                            {formatPriceDA(advanceRestTotalDA)}
                          </strong>{" "}
                          en espèces directement auprès du chauffeur-livreur certifié, seulement
                          après déballage complet, vérification des accessoires d&apos;origine et
                          contrôle physique de l&apos;appareil.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Option 2 : Virement BaridiMob devant le livreur */}
                  <div
                    role="radio"
                    aria-checked={balanceMethod === "cod_baridimob"}
                    tabIndex={0}
                    onClick={() => setBalanceMethod("cod_baridimob")}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setBalanceMethod("cod_baridimob");
                      }
                    }}
                    className={`rounded-2xl p-4 transition-all cursor-pointer ${
                      balanceMethod === "cod_baridimob"
                        ? "border-2 border-emerald-600 bg-emerald-50/25 shadow-2xs"
                        : "border border-slate-200 bg-slate-50/40 hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                          balanceMethod === "cod_baridimob"
                            ? "border-blue-600 bg-blue-600"
                            : "border-slate-300 bg-white"
                        }`}
                      >
                        {balanceMethod === "cod_baridimob" && (
                          <span className="h-1.5 w-1.5 rounded-full bg-white" />
                        )}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <img
                              src="/images/baridimob.jpg"
                              alt="BaridiMob"
                              className="h-5 w-5 shrink-0 rounded-full object-contain"
                            />
                            <h3 className="text-sm font-extrabold text-[#0B1528]">
                              Virement BaridiMob instantané devant le livreur
                            </h3>
                          </div>
                          <span className="text-[11px] font-semibold text-slate-500">
                            Sans frais
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                          Effectuez le virement BaridiMob de{" "}
                          <strong className="text-[#0B1528]">
                            {displayPrice(advanceRestTotalDA)}
                          </strong>{" "}
                          sur place via votre application dès que le livreur a installé et vérifié
                          la machine à votre domicile. Le livreur valide la transaction
                          immédiatement.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Option 3 : Carte Edahabia devant le livreur */}
                  <div
                    role="radio"
                    aria-checked={balanceMethod === "cod_edahabia"}
                    tabIndex={0}
                    onClick={() => setBalanceMethod("cod_edahabia")}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setBalanceMethod("cod_edahabia");
                      }
                    }}
                    className={`rounded-2xl p-4 transition-all cursor-pointer ${
                      balanceMethod === "cod_edahabia"
                        ? "border-2 border-emerald-600 bg-emerald-50/25 shadow-2xs"
                        : "border border-slate-200 bg-slate-50/40 hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                          balanceMethod === "cod_edahabia"
                            ? "border-blue-600 bg-blue-600"
                            : "border-slate-300 bg-white"
                        }`}
                      >
                        {balanceMethod === "cod_edahabia" && (
                          <span className="h-1.5 w-1.5 rounded-full bg-white" />
                        )}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <img
                              src="/images/cib-edahabia.png"
                              alt="Carte Edahabia"
                              className="h-5 w-5 shrink-0 rounded object-contain"
                            />
                            <h3 className="text-sm font-extrabold text-[#0B1528]">
                              Carte Edahabia à la réception
                            </h3>
                          </div>
                          <span className="text-[11px] font-semibold text-slate-500">
                            Algérie Poste
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                          Réglez le reste de{" "}
                          <strong className="text-[#0B1528]">
                            {formatPriceDA(advanceRestTotalDA)}
                          </strong>{" "}
                          par carte Edahabia lors de la remise de votre commande.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Option 4 : Carte Visa / Mastercard (Étranger - EUR) */}
                  <div
                    role="radio"
                    aria-checked={balanceMethod === "cod_visa"}
                    tabIndex={0}
                    onClick={() => setBalanceMethod("cod_visa")}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setBalanceMethod("cod_visa");
                      }
                    }}
                    className={`rounded-2xl p-4 transition-all cursor-pointer ${
                      balanceMethod === "cod_visa"
                        ? "border-2 border-sky-600 bg-sky-50/30 shadow-2xs"
                        : "border border-slate-200 bg-slate-50/40 hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                          balanceMethod === "cod_visa"
                            ? "border-sky-600 bg-sky-600"
                            : "border-slate-300 bg-white"
                        }`}
                      >
                        {balanceMethod === "cod_visa" && (
                          <span className="h-1.5 w-1.5 rounded-full bg-white" />
                        )}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <img
                              src="/images/visa.png"
                              alt="Carte Visa"
                              className="h-5 w-6 shrink-0 rounded object-contain"
                            />
                            <h3 className="text-sm font-extrabold text-[#0B1528]">
                              Carte Visa / Mastercard (Étranger — EUR)
                            </h3>
                          </div>
                          <span className="rounded-md bg-sky-600 px-2 py-0.5 text-[10px] font-extrabold text-white">
                            {formatPriceEURFromDA(advanceRestTotalDA)}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                          Pour un règlement du solde depuis l&apos;étranger : réglez{" "}
                          <strong className="text-[#0B1528]">
                            {formatPriceEURFromDA(advanceRestTotalDA)}
                          </strong>{" "}
                          (≈ {formatPriceDA(advanceRestTotalDA)}) par carte Visa / Mastercard avant ou
                          à la livraison.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Option 5 : PayPal (Étranger - EUR) */}
                  <div
                    role="radio"
                    aria-checked={balanceMethod === "cod_paypal"}
                    tabIndex={0}
                    onClick={() => setBalanceMethod("cod_paypal")}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setBalanceMethod("cod_paypal");
                      }
                    }}
                    className={`rounded-2xl p-4 transition-all cursor-pointer ${
                      balanceMethod === "cod_paypal"
                        ? "border-2 border-indigo-600 bg-indigo-50/30 shadow-2xs"
                        : "border border-slate-200 bg-slate-50/40 hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                          balanceMethod === "cod_paypal"
                            ? "border-indigo-600 bg-indigo-600"
                            : "border-slate-300 bg-white"
                        }`}
                      >
                        {balanceMethod === "cod_paypal" && (
                          <span className="h-1.5 w-1.5 rounded-full bg-white" />
                        )}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <img
                              src="/images/paypal.png"
                              alt="PayPal"
                              className="h-5 w-5 shrink-0 rounded object-contain"
                            />
                            <h3 className="text-sm font-extrabold text-[#0B1528]">
                              PayPal International (Étranger — EUR)
                            </h3>
                          </div>
                          <span className="rounded-md bg-indigo-600 px-2 py-0.5 text-[10px] font-extrabold text-white">
                            {formatPriceEURFromDA(advanceRestTotalDA)}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                          Réglez le reste de{" "}
                          <strong className="text-[#0B1528]">
                            {formatPriceEURFromDA(advanceRestTotalDA)}
                          </strong>{" "}
                          (≈ {formatPriceDA(advanceRestTotalDA)}) en Euros via PayPal lors de la
                          livraison.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <p className="flex items-center gap-1.5 pt-1 text-[11px] text-slate-500">
                  <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span>
                    Garantie 0% : Aucun intérêt, aucun frais caché ni frais de dossier. Montant
                    strict du reste :{" "}
                    <strong className="text-[#0B1528]">
                      {displayRestPrice(advanceRestTotalDA)}
                    </strong>
                    {anyEuroMode ? ` (≈ ${formatPriceDA(advanceRestTotalDA)})` : ""}.
                  </span>
                </p>
              </section>

              {/* Erreur validation + Bouton principal */}
              <div className="space-y-3">
                {formError && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
                    {formError}
                  </div>
                )}

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-[#0B7A4B] to-emerald-600 px-6 py-4 text-sm font-extrabold tracking-wide text-white shadow-md transition-all hover:from-[#09643D] hover:to-emerald-700 hover:shadow-lg sm:text-base cursor-pointer"
                >
                  <Lock className="h-4 w-4 shrink-0" />
                  <span>
                    Confirmer ma commande &amp; payer l&apos;avance (
                    {displayPrice(advanceDepositTotalDA)})
                  </span>
                  <ArrowRight className="h-5 w-5 shrink-0" />
                </button>
                <p className="text-center text-[11px] text-slate-400">
                  Paiement sécurisé • Votre stock est bloqué immédiatement après validation
                </p>
              </div>
            </div>

            {/* Colonne Droite : Récapitulatif de commande, Barre progression & Garanties */}
            <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
              <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs space-y-5">
                <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <h2 className="text-lg font-extrabold leading-snug text-[#0B1528]">
                    Récapitulatif de commande
                  </h2>
                  <span className="shrink-0 rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold text-[#0B1528]">
                    {advanceCount} article{advanceCount > 1 ? "s" : ""}
                  </span>
                </div>

                {/* Liste des produits Formule 2 */}
                <div className="divide-y divide-slate-100">
                  {advanceItems.map((item) => (
                    <div
                      key={`${item.product.id}-${item.selectedColor ?? ""}`}
                      className="flex items-start gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-slate-100 bg-[#F4F7FA]">
                        <img
                          src={item.product.image}
                          alt={item.product.name}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            {item.product.brand}
                          </span>
                          <span className="text-[11px] font-semibold text-slate-500">
                            Qté : {item.quantity}
                          </span>
                        </div>
                        <Link
                          href={`/produits/${item.product.slug}`}
                          className="line-clamp-2 text-xs font-extrabold text-[#0B1528] hover:text-emerald-700"
                        >
                          {item.product.name}
                        </Link>
                        <span className="block truncate font-mono text-[10px] text-slate-400">
                          Réf : {item.product.id.toUpperCase()}
                          {item.selectedColor ? ` • ${item.selectedColor}` : ""}
                        </span>
                        <div className="mt-2 flex items-center justify-between gap-2">
                          <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                            Achat avec Avance
                          </span>
                          <span className="text-sm font-black text-[#0B1528]">
                            {displayPrice(item.product.priceDA * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Détail prix */}
                <div className="space-y-2 border-t border-slate-100 pt-4 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">Prix catalogue officiel :</span>
                    <span className="font-bold text-[#0B1528]">
                      {displayPrice(advanceTotalDA)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">
                      Frais de livraison ({wilayaShort}) :
                    </span>
                    <span className="font-bold text-emerald-700">Gratuite (Offerte)</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">Majoration ou intérêts de dossier :</span>
                    <span className="font-bold text-emerald-700">0 DA (0%)</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">TVA et garanties légales :</span>
                    <span className="font-bold text-[#0B1528]">Incluses</span>
                  </div>
                </div>

                {/* Deux boîtes : Avance requise / Reste dû */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200/80 bg-emerald-50/80 px-4 py-3">
                    <div>
                      <span className="block text-[10px] font-extrabold uppercase tracking-wider text-emerald-800">
                        AVANCE INITIALE ({advanceMethod.toUpperCase()}) :
                      </span>
                      <span className="text-[11px] text-emerald-700">
                        {isEuroMode
                          ? `À régler en € (≈ ${formatPriceDA(advanceDepositTotalDA)})`
                          : "Montant libre choisi"}
                      </span>
                    </div>
                    <span className="text-xl font-black text-emerald-700 shrink-0">
                      {displayPrice(advanceDepositTotalDA)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50 px-4 py-3">
                    <div>
                      <span className="block text-[10px] font-extrabold uppercase tracking-wider text-[#0B1528]">
                        RESTE À SOLDER SOUS 3 MOIS :
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {balanceMethod === "cod_cash"
                          ? "Espèces au livreur"
                          : balanceMethod === "cod_edahabia"
                            ? "Edahabia devant le livreur"
                            : balanceMethod === "cod_visa"
                              ? `Visa (Étranger • ≈ ${formatPriceDA(advanceRestTotalDA)})`
                              : balanceMethod === "cod_paypal"
                                ? `PayPal (Étranger • ≈ ${formatPriceDA(advanceRestTotalDA)})`
                                : "BaridiMob devant le livreur"}
                      </span>
                    </div>
                    <span className="text-lg font-black text-[#0B1528] shrink-0">
                      {displayRestPrice(advanceRestTotalDA)}
                    </span>
                  </div>
                </div>

                {/* Barre de progression Avance vs Reste */}
                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <span className="text-emerald-700">Avance ({advancePercent}%)</span>
                    <span className="text-slate-500">Reste ({restPercent}%)</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                      style={{ width: `${advancePercent}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-emerald-700">
                      {displayPrice(advanceDepositTotalDA)} versés
                    </span>
                    <span className="text-slate-500">
                      {displayRestPrice(advanceRestTotalDA)} restants
                    </span>
                  </div>
                  <p className="pt-1 text-center text-xs font-extrabold text-[#0B1528]">
                    Total Produit = {displayPrice(advanceTotalDA)}
                  </p>
                </div>
              </div>

              {/* Bloc Garanties & WhatsApp */}
              <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs space-y-4">
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0B1528] text-white">
                    <Lock className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs font-extrabold text-[#0B1528]">
                      Garantie jusqu&apos;à 24 Mois (Algérie)
                    </p>
                    <p className="text-[11px] text-slate-500">
                      24 mois pour les marques officielles en Algérie (12 mois pour les autres
                      marques) avec pièces d&apos;origine
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
                    <PackageCheck className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs font-extrabold text-[#0B1528]">
                      Déballage et Test Obligatoire
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Le livreur ouvre le carton avec vous pour inspecter l&apos;appareil
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-[#0B1528]">
                    <Headphones className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs font-extrabold text-[#0B1528]">Service Client Direct</p>
                    <p className="text-[11px] text-slate-500">
                      Conseillers joignables au {BARIDIMOB_OFFICIAL_ACCOUNT.whatsappDisplay}
                    </p>
                  </div>
                </div>

                <a
                  href={BARIDIMOB_OFFICIAL_ACCOUNT.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-extrabold text-[#0B1528] hover:border-emerald-300 hover:bg-emerald-50/60 transition-colors"
                >
                  <MessageCircle className="h-4 w-4 text-emerald-600" />
                  <span>Besoin d&apos;aide ? Poser une question WhatsApp</span>
                </a>
              </div>

              <p className="rounded-xl border border-slate-200/70 bg-slate-100/80 px-4 py-2.5 text-center text-[11px] text-slate-500">
                Plateforme e-commerce certifiée Algérie • Tous droits réservés • Paiement sécurisé
              </p>
            </aside>
          </form>
        )}
      </div>
    </div>
  );
}

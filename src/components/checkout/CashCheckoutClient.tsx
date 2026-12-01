"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  FileText,
  Headphones,
  Info,
  MapPin,
  MessageCircle,
  PackageCheck,
  Phone,
  ShieldCheck,
  ShoppingCart,
  Truck,
  Upload,
  User,
  X,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatPriceDA } from "@/data/catalog";
import {
  BARIDIMOB_OFFICIAL_ACCOUNT,
  DEFAULT_WILAYA,
  WILAYAS_ALGERIE,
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

type CashPaymentMethod = "baridimob" | "edahabia" | "visa" | "paypal" | "cod";

interface SubmittedCashOrder {
  reference: string;
  fullName: string;
  phone: string;
  wilaya: string;
  commune: string;
  address: string;
  instructions: string;
  paymentMethod: CashPaymentMethod;
  receiptFileName: string | null;
  items: CartItem[];
  totalDA: number;
}

export function CashCheckoutClient() {
  const router = useRouter();
  const { cart, clearFormula } = useStore();

  const cashItems = useMemo(() => cart.filter((item) => item.formula === 1), [cart]);
  const cashCount = useMemo(
    () => cashItems.reduce((sum, item) => sum + item.quantity, 0),
    [cashItems]
  );
  const cashTotalDA = useMemo(
    () => cashItems.reduce((sum, item) => sum + item.product.priceDA * item.quantity, 0),
    [cashItems]
  );

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [wilaya, setWilaya] = useState(DEFAULT_WILAYA);
  const [commune, setCommune] = useState("");
  const [address, setAddress] = useState("");
  const [instructions, setInstructions] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<CashPaymentMethod>("cod");
  const [lastOnlineMethod, setLastOnlineMethod] = useState<
    Exclude<CashPaymentMethod, "cod">
  >("baridimob");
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
  const [receiptFileName, setReceiptFileName] = useState<string | null>(null);
  const [ripCopied, setRipCopied] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedOrder] = useState<SubmittedCashOrder | null>(null);

  const isEuroMode = isEuroPaymentMethod(paymentMethod);
  const displayPrice = (amountDA: number) =>
    isEuroMode ? formatPriceEURFromDA(amountDA) : formatPriceDA(amountDA);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const wilayaShort = useMemo(() => formatWilayaShort(wilaya), [wilaya]);

  const handleCopyRip = async () => {
    try {
      await navigator.clipboard.writeText(BARIDIMOB_OFFICIAL_ACCOUNT.rip);
      setRipCopied(true);
      setTimeout(() => setRipCopied(false), 2200);
    } catch {
      setRipCopied(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setReceiptFileName(file ? file.name : null);
    if (file) {
      setPaymentMethod("baridimob");
    }
  };

  const handleClearReceipt = () => {
    setReceiptFileName(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (cashItems.length === 0) {
      setFormError("Votre panier Cash est vide.");
      return;
    }

    if (!validatePhoneOrInternational(phone, isEuroMode)) {
      setFormError(
        isEuroMode
          ? "Veuillez saisir un numéro de téléphone valide (algérien ou international, ex : +33 6 12 34 56 78 ou 0550 12 34 56)."
          : "Veuillez saisir un numéro de téléphone algérien valide (ex : 0550 12 34 56)."
      );
      return;
    }

    if (paymentMethod === "baridimob") {
      const baridiErr = validateBaridiMobPayerInfo(baridimobPayer);
      if (baridiErr) {
        setFormError(baridiErr);
        return;
      }
    } else if (paymentMethod === "edahabia") {
      const edhErr = validateEdahabiaPayerInfo(edahabiaPayer);
      if (edhErr) {
        setFormError(edhErr);
        return;
      }
    } else if (paymentMethod === "visa") {
      const visaErr = validateVisaPayerInfo(visaPayer);
      if (visaErr) {
        setFormError(visaErr);
        return;
      }
    } else if (paymentMethod === "paypal") {
      const ppErr = validatePaypalPayerInfo(paypalPayer);
      if (ppErr) {
        setFormError(ppErr);
        return;
      }
    }

    const refSuffix = Date.now().toString().slice(-4);
    const year = new Date().getFullYear();
    const totalEUR = isEuroMode ? convertDAToEUR(cashTotalDA) : undefined;
    saveConfirmedOrder({
      formula: 1,
      reference: `CMD-CASH-${year}-${refSuffix}`,
      createdAtISO: new Date().toISOString(),
      fullName: fullName.trim(),
      phone: phone.trim(),
      wilaya,
      commune: commune.trim(),
      address: address.trim(),
      instructions: instructions.trim(),
      cashPaymentMethod: paymentMethod,
      currency: isEuroMode ? "EUR" : "DZD",
      totalEUR,
      receiptFileName,
      baridimobPayer:
        paymentMethod === "baridimob"
          ? {
              senderRip: baridimobPayer.senderRip.trim(),
              senderAccountName: baridimobPayer.senderAccountName.trim(),
              senderPhone: baridimobPayer.senderPhone.trim(),
              transactionRef: baridimobPayer.transactionRef.trim(),
            }
          : undefined,
      edahabiaPayer:
        paymentMethod === "edahabia"
          ? {
              cardLast4: edahabiaPayer.cardNumber.replace(/\s+/g, "").slice(-4),
              holderName: edahabiaPayer.holderName.trim(),
              phone: edahabiaPayer.phone.trim(),
              transactionRef: edahabiaPayer.transactionRef.trim(),
            }
          : undefined,
      internationalPayer:
        paymentMethod === "visa"
          ? {
              method: "visa",
              holderName: visaPayer.holderName.trim(),
              email: visaPayer.email.trim(),
              cardLast4: visaPayer.cardNumber.replace(/\s+/g, "").slice(-4),
            }
          : paymentMethod === "paypal"
            ? {
                method: "paypal",
                holderName: paypalPayer.holderName.trim(),
                email: paypalPayer.paypalEmail.trim(),
                transactionRef: paypalPayer.transactionRef.trim(),
              }
            : undefined,
      items: cashItems.map((item) => ({ ...item })),
      totalDA: cashTotalDA,
    });

    clearFormula(1);
    router.push("/commande/confirmation");
  };

  const remainingOtherCount = useMemo(
    () => cart.filter((item) => item.formula !== 1).reduce((sum, i) => sum + i.quantity, 0),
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
                Finaliser ma commande Cash (Comptant)
              </h1>
              <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                Formule 1 : Sans majoration (0 DA)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Contenu principal */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {submittedOrder ? (
          /* État de confirmation de commande Cash */
          <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 space-y-6">
            <div className="flex flex-col items-center text-center space-y-3 border-b border-slate-100 pb-6">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <CheckCircle2 className="h-9 w-9" />
              </div>
              <span className="rounded-full bg-[#0B1528] px-3 py-1 text-[11px] font-extrabold tracking-wider text-white">
                COMMANDE N° {submittedOrder.reference}
              </span>
              <h2 className="text-2xl font-black text-[#0B1528]">
                Commande Cash enregistrée avec succès !
              </h2>
              <p className="max-w-xl text-sm text-slate-600">
                Merci <strong>{submittedOrder.fullName}</strong>. Un conseiller Électroménager
                Monde vous appellera au <strong>{submittedOrder.phone}</strong> sous 15 minutes
                pour valider l&apos;adresse et programmer le créneau de livraison.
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
                  MODE DE RÈGLEMENT CHOISI
                </span>
                {submittedOrder.paymentMethod === "baridimob" ? (
                  <>
                    <p className="font-bold text-[#0B1528]">
                      Paiement par BaridiMob (Avant expédition)
                    </p>
                    <p className="inline-flex items-center gap-1.5 rounded-md bg-amber-50 border border-amber-200 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
                      <Info className="h-3.5 w-3.5 shrink-0" />
                      Statut : En attente de validation par le service comptabilité
                    </p>
                    {submittedOrder.receiptFileName ? (
                      <p className="text-[11px] font-medium text-emerald-700">
                        Reçu joint : {submittedOrder.receiptFileName}
                      </p>
                    ) : (
                      <p className="text-[11px] text-slate-500">
                        Pensez à envoyer votre reçu sur WhatsApp au{" "}
                        <strong>{BARIDIMOB_OFFICIAL_ACCOUNT.whatsappDisplay}</strong> avec la
                        référence <strong>{submittedOrder.reference}</strong>.
                      </p>
                    )}
                  </>
                ) : (
                  <>
                    <p className="font-bold text-emerald-700">
                      Paiement en espèces à la livraison (À la réception)
                    </p>
                    <p className="text-slate-600">
                      Aucun acompte payé en ligne. Règlement direct après déballage et
                      vérification physique devant le transporteur.
                    </p>
                  </>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#0B1528]">
                  Articles commandés ({submittedOrder.items.reduce((s, i) => s + i.quantity, 0)})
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
        ) : cashItems.length === 0 ? (
          /* Panier Cash vide */
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center shadow-2xs">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <ShoppingCart className="h-7 w-7" />
            </div>
            <h2 className="mt-4 text-xl font-extrabold text-[#0B1528]">
              Aucun article en Formule Cash dans votre panier
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
              Ajoutez un appareil en sélectionnant la <strong>Formule 1 : Achat Cash</strong> ou
              basculez un article existant depuis votre panier.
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
          /* Formulaire principal de finalisation Cash */
          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start"
          >
            {/* Colonne gauche : Étapes 1, 2 & Bouton de confirmation */}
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
                  {/* Nom et Prénom */}
                  <div>
                    <label
                      htmlFor="cash-fullname"
                      className="mb-1.5 block text-xs font-bold text-[#0B1528]"
                    >
                      Nom et Prénom <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="cash-fullname"
                        required
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Karim Benali"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3 pl-10 pr-3.5 text-sm font-medium text-[#0B1528] placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Numéro de téléphone */}
                  <div>
                    <label
                      htmlFor="cash-phone"
                      className="mb-1.5 block text-xs font-bold text-[#0B1528]"
                    >
                      {isEuroMode
                        ? "Téléphone (algérien ou international)"
                        : "Numéro de téléphone algérien"}{" "}
                      <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="cash-phone"
                        required
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder={isEuroMode ? "+33 6 12 34 56 78 ou 0550 12 34 56" : "0550 12 34 56"}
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

                  {/* Wilaya de destination */}
                  <div>
                    <label
                      htmlFor="cash-wilaya"
                      className="mb-1.5 block text-xs font-bold text-[#0B1528]"
                    >
                      Wilaya de destination <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <select
                        id="cash-wilaya"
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

                  {/* Commune / Ville */}
                  <div>
                    <label
                      htmlFor="cash-commune"
                      className="mb-1.5 block text-xs font-bold text-[#0B1528]"
                    >
                      Commune / Ville <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Building2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="cash-commune"
                        required
                        type="text"
                        value={commune}
                        onChange={(e) => setCommune(e.target.value)}
                        placeholder="Bab Ezzouar"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3 pl-10 pr-3.5 text-sm font-medium text-[#0B1528] placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Adresse complète */}
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="cash-address"
                      className="mb-1.5 block text-xs font-bold text-[#0B1528]"
                    >
                      Adresse complète de livraison <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="cash-address"
                        required
                        type="text"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Cité 8 Mai 1945, Bâtiment C3, Apt 14 (Près du Centre Commercial)"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3 pl-10 pr-3.5 text-sm font-medium text-[#0B1528] placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Instructions complémentaires */}
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="cash-instructions"
                      className="mb-1.5 block text-xs font-bold text-[#0B1528]"
                    >
                      Instructions complémentaires de livraison{" "}
                      <span className="font-medium text-slate-400">(Facultatif)</span>
                    </label>
                    <textarea
                      id="cash-instructions"
                      rows={3}
                      value={instructions}
                      onChange={(e) => setInstructions(e.target.value)}
                      placeholder="ex: Interphone en panne, me joindre par téléphone à l'arrivée. Présence après 16h30 souhaitée"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-3 text-sm font-medium text-[#0B1528] placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                {/* Bandeau Engagement Qualité */}
                <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-emerald-200/80 bg-emerald-50/70 px-4 py-3 text-xs leading-relaxed text-slate-700">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <p>
                    <strong className="text-emerald-800">
                      Engagement Qualité 58 Wilayas :
                    </strong>{" "}
                    Livraison sécurisée avec déballage obligatoire et vérification de conformité
                    de l&apos;appareil avant remise du paiement au transporteur certifié.
                  </p>
                </div>
              </section>

              {/* BLOC 2 : Mode de règlement au comptant */}
              <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs">
                <div className="flex items-start gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0B1528] text-sm font-extrabold text-white">
                    2
                  </span>
                  <div>
                    <h2 className="text-lg font-extrabold text-[#0B1528]">
                      Mode de règlement au comptant
                    </h2>
                    <p className="text-xs text-slate-500">
                      Sélectionnez votre modalité préférée sans intérêt ni surcoût caché
                    </p>
                  </div>
                </div>

                <div className="mt-5 space-y-5">
                  {/* Étape 2A : Choix principal — À la livraison VS Maintenant en ligne */}
                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("cod")}
                      className={`flex items-start gap-3 rounded-2xl p-4 text-left transition-all cursor-pointer ${
                        paymentMethod === "cod"
                          ? "border-2 border-emerald-600 bg-emerald-50/35 shadow-xs"
                          : "border border-slate-200 bg-white hover:border-slate-300"
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                          paymentMethod === "cod"
                            ? "border-emerald-600 bg-emerald-600"
                            : "border-slate-300 bg-white"
                        }`}
                      >
                        {paymentMethod === "cod" && (
                          <span className="h-1.5 w-1.5 rounded-full bg-white" />
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <span className="block text-sm font-extrabold text-[#0B1528]">
                          Payer à la livraison
                        </span>
                        <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                          Réglez en espèces à la réception après vérification physique de
                          l&apos;appareil.
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod(lastOnlineMethod)}
                      className={`flex items-start gap-3 rounded-2xl p-4 text-left transition-all cursor-pointer ${
                        paymentMethod !== "cod"
                          ? "border-2 border-emerald-600 bg-emerald-50/35 shadow-xs"
                          : "border border-slate-200 bg-white hover:border-slate-300"
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                          paymentMethod !== "cod"
                            ? "border-emerald-600 bg-emerald-600"
                            : "border-slate-300 bg-white"
                        }`}
                      >
                        {paymentMethod !== "cod" && (
                          <span className="h-1.5 w-1.5 rounded-full bg-white" />
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-extrabold text-[#0B1528]">
                            Payer maintenant
                          </span>
                          <CreditCard className="h-4 w-4 shrink-0 text-emerald-600" />
                        </div>
                        <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                          BaridiMob, Edahabia (DA) ou depuis l&apos;étranger par Visa / PayPal (€).
                        </p>
                      </div>
                    </button>
                  </div>

                  {/* Contenu conditionnel selon le choix principal */}
                  {paymentMethod === "cod" ? (
                    <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/35 p-4 space-y-2.5">
                      <p className="text-xs font-extrabold text-[#0B1528]">
                        Paiement en espèces à la livraison sélectionné
                      </p>
                      <p className="text-xs leading-relaxed text-slate-600">
                        <strong className="text-[#0B1528]">Aucun acompte demandé en ligne.</strong>{" "}
                        Vous réglez{" "}
                        <strong className="text-[#0B1528]">{formatPriceDA(cashTotalDA)}</strong>{" "}
                        directement au transporteur après déballage complet et contrôle de la
                        garantie (jusqu&apos;à 24 mois selon la marque en Algérie).
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5">
                      <div>
                        <p className="text-xs font-extrabold uppercase tracking-wider text-[#0B1528]">
                          Choisissez votre moyen de paiement immédiat
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          Sélectionnez un moyen local (en DA) ou international depuis l&apos;étranger
                          (prix affiché en €)
                        </p>
                      </div>

                      {/* Sélecteur des 4 moyens en ligne */}
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <button
                          type="button"
                          onClick={() => {
                            setLastOnlineMethod("baridimob");
                            setPaymentMethod("baridimob");
                          }}
                          className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-all cursor-pointer ${
                            paymentMethod === "baridimob"
                              ? "border-2 border-emerald-600 bg-white shadow-2xs"
                              : "border-slate-200 bg-white/80 hover:border-slate-300"
                          }`}
                        >
                          <img
                            src="/images/baridimob.jpg"
                            alt="BaridiMob / CCP"
                            className="h-9 w-9 shrink-0 rounded-lg border border-slate-200 bg-white object-contain p-0.5"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-extrabold text-[#0B1528]">
                              BaridiMob / CCP
                            </p>
                            <p className="text-[11px] text-slate-500">
                              Algérie • {formatPriceDA(cashTotalDA)}
                            </p>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setLastOnlineMethod("edahabia");
                            setPaymentMethod("edahabia");
                          }}
                          className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-all cursor-pointer ${
                            paymentMethod === "edahabia"
                              ? "border-2 border-amber-500 bg-white shadow-2xs"
                              : "border-slate-200 bg-white/80 hover:border-slate-300"
                          }`}
                        >
                          <img
                            src="/images/cib-edahabia.png"
                            alt="Carte Edahabia"
                            className="h-9 w-9 shrink-0 rounded-lg border border-slate-200 bg-white object-contain p-0.5"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-extrabold text-[#0B1528]">
                              Carte Edahabia
                            </p>
                            <p className="text-[11px] text-slate-500">
                              Algérie Poste • {formatPriceDA(cashTotalDA)}
                            </p>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setLastOnlineMethod("visa");
                            setPaymentMethod("visa");
                          }}
                          className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-all cursor-pointer ${
                            paymentMethod === "visa"
                              ? "border-2 border-sky-600 bg-white shadow-2xs"
                              : "border-slate-200 bg-white/80 hover:border-slate-300"
                          }`}
                        >
                          <img
                            src="/images/visa.png"
                            alt="Carte Visa"
                            className="h-9 w-9 shrink-0 rounded-lg border border-slate-200 bg-white object-contain p-0.5"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-extrabold text-[#0B1528]">
                              Carte Visa (Étranger)
                            </p>
                            <p className="text-[11px] font-bold text-sky-700">
                              En Euros • {formatPriceEURFromDA(cashTotalDA)}
                            </p>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setLastOnlineMethod("paypal");
                            setPaymentMethod("paypal");
                          }}
                          className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-all cursor-pointer ${
                            paymentMethod === "paypal"
                              ? "border-2 border-indigo-600 bg-white shadow-2xs"
                              : "border-slate-200 bg-white/80 hover:border-slate-300"
                          }`}
                        >
                          <img
                            src="/images/paypal.png"
                            alt="PayPal"
                            className="h-9 w-9 shrink-0 rounded-lg border border-slate-200 bg-white object-contain p-1"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-extrabold text-[#0B1528]">
                              PayPal (Étranger)
                            </p>
                            <p className="text-[11px] font-bold text-indigo-700">
                              En Euros • {formatPriceEURFromDA(cashTotalDA)}
                            </p>
                          </div>
                        </button>
                      </div>

                      {/* Formulaire unique du moyen sélectionné */}
                      {paymentMethod === "baridimob" && (
                        <div className="space-y-4">
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div className="rounded-xl border border-slate-200/80 bg-white p-3.5">
                              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                RIP / CCP OFFICIEL
                              </span>
                              <div className="mt-1 flex items-center justify-between gap-2">
                                <span className="font-mono text-xs font-extrabold text-[#0B1528] sm:text-sm">
                                  {BARIDIMOB_OFFICIAL_ACCOUNT.rip}
                                </span>
                                <button
                                  type="button"
                                  onClick={handleCopyRip}
                                  className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-1 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100 cursor-pointer shrink-0"
                                >
                                  {ripCopied ? (
                                    <>
                                      <Check className="h-3 w-3" />
                                      <span>Copié</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="h-3 w-3" />
                                      <span>Copier</span>
                                    </>
                                  )}
                                </button>
                              </div>
                              <span className="mt-1 block text-[11px] font-semibold text-slate-600">
                                Clé BaridiMob : {BARIDIMOB_OFFICIAL_ACCOUNT.cle}
                              </span>
                            </div>

                            <div className="rounded-xl border border-slate-200/80 bg-white p-3.5">
                              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                TITULAIRE OFFICIEL
                              </span>
                              <p className="mt-1 text-xs font-extrabold text-[#0B1528] sm:text-sm">
                                {BARIDIMOB_OFFICIAL_ACCOUNT.holder}
                              </p>
                              <p className="mt-1 text-[11px] text-slate-500">
                                {BARIDIMOB_OFFICIAL_ACCOUNT.institution}
                              </p>
                            </div>
                          </div>

                          <BaridiMobSenderFields
                            value={baridimobPayer}
                            onChange={setBaridimobPayer}
                            required
                            fallbackName={fullName}
                            fallbackPhone={phone}
                            idPrefix="cash-bm"
                          />

                          <div className="rounded-xl border border-slate-200/80 bg-white p-4 space-y-2.5">
                            <div>
                              <p className="text-xs font-extrabold text-[#0B1528]">
                                Transmettre votre reçu ou capture d&apos;écran BaridiMob
                              </p>
                              <p className="mt-0.5 text-[11px] text-slate-500">
                                Facultatif à cette étape : vous pouvez aussi l&apos;envoyer sur
                                WhatsApp officiel au{" "}
                                <strong className="text-[#0B1528]">
                                  {BARIDIMOB_OFFICIAL_ACCOUNT.whatsappDisplay}
                                </strong>{" "}
                                avec votre nom.
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-3">
                              <input
                                ref={fileInputRef}
                                type="file"
                                accept=".png,.jpg,.jpeg,.pdf"
                                onChange={handleFileChange}
                                className="hidden"
                              />
                              <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="inline-flex items-center gap-2 rounded-xl bg-[#0B1528] px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer"
                              >
                                <Upload className="h-3.5 w-3.5" />
                                <span>Téléverser le reçu (PNG, JPG, PDF)</span>
                              </button>

                              {receiptFileName && (
                                <span className="inline-flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800">
                                  <span className="max-w-[200px] truncate">{receiptFileName}</span>
                                  <button
                                    type="button"
                                    onClick={handleClearReceipt}
                                    aria-label="Supprimer le fichier"
                                    className="rounded p-0.5 text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                                  >
                                    <X className="h-3.5 w-3.5" />
                                  </button>
                                </span>
                              )}
                            </div>

                            <p className="flex items-center gap-1.5 text-[11px] text-slate-500">
                              <Info className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                              <span>
                                Statut initial de la commande : &quot;En attente de validation par
                                le service comptabilité&quot;
                              </span>
                            </p>
                          </div>
                        </div>
                      )}

                      {paymentMethod === "edahabia" && (
                        <EdahabiaFields
                          value={edahabiaPayer}
                          onChange={setEdahabiaPayer}
                          required
                          fallbackName={fullName}
                          fallbackPhone={phone}
                          idPrefix="cash-edh"
                        />
                      )}

                      {paymentMethod === "visa" && (
                        <VisaFields
                          value={visaPayer}
                          onChange={setVisaPayer}
                          amountDA={cashTotalDA}
                          required
                          fallbackName={fullName}
                          idPrefix="cash-visa"
                        />
                      )}

                      {paymentMethod === "paypal" && (
                        <PaypalFields
                          value={paypalPayer}
                          onChange={setPaypalPayer}
                          amountDA={cashTotalDA}
                          required
                          fallbackName={fullName}
                          idPrefix="cash-pp"
                        />
                      )}
                    </div>
                  )}
                </div>
              </section>

              {/* BLOC 3 : Bouton final de confirmation */}
              <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs space-y-4">
                {formError && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
                    {formError}
                  </div>
                )}

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-[#0B7A4B] px-6 py-4 text-base font-extrabold text-white shadow-sm transition-colors hover:bg-[#09643D] cursor-pointer"
                >
                  <span>Confirmer ma commande Cash ({displayPrice(cashTotalDA)})</span>
                  <ArrowRight className="h-5 w-5" />
                </button>

                <p className="flex items-start gap-2 text-[11px] leading-relaxed text-slate-500">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>
                    En confirmant votre commande, vous acceptez les Conditions Générales de Vente
                    d&apos;Électroménager Monde. Un conseiller commercial prendra contact avec vous
                    dans un délai de 15 minutes pour valider l&apos;adresse exacte et programmer le
                    créneau de passage du camion.
                  </span>
                </p>
              </section>
            </div>

            {/* Colonne droite : Récapitulatif sticky, Engagements & WhatsApp */}
            <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-6">
              {/* Récapitulatif des produits Cash */}
              <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs">
                <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/90 px-5 py-4">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ShoppingCart className="h-4 w-4 shrink-0 text-[#0B1528]" />
                    <h2 className="text-base font-extrabold leading-snug text-[#0B1528]">
                      Récapitulatif des produits Cash
                    </h2>
                  </div>
                  <span className="rounded-full bg-[#0B1528] px-3 py-1 text-[11px] font-bold text-white shrink-0">
                    {cashCount} article{cashCount > 1 ? "s" : ""}
                  </span>
                </div>

                <div className="p-5 space-y-5">
                  {/* Liste des articles */}
                  <div className="divide-y divide-slate-100">
                    {cashItems.map((item) => (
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
                          <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            {item.product.brand} OFFICIEL
                          </span>
                          <Link
                            href={`/produits/${item.product.slug}`}
                            className="line-clamp-2 text-xs font-extrabold text-[#0B1528] hover:text-emerald-700"
                          >
                            {item.product.name}
                          </Link>
                          <span className="mt-0.5 block truncate font-mono text-[10px] text-slate-400">
                            Réf : {item.product.id.toUpperCase()}
                            {item.selectedColor ? ` • ${item.selectedColor}` : ""}
                          </span>
                          <div className="mt-2 flex items-center justify-between gap-2">
                            <span className="rounded bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                              Formule Cash
                            </span>
                            <div className="text-right">
                              <span className="block text-[10px] text-slate-400">
                                Qté : {item.quantity}
                              </span>
                              <span className="text-sm font-black text-[#0B1528]">
                                {displayPrice(item.product.priceDA * item.quantity)}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Détail des coûts */}
                  <div className="space-y-2 border-t border-slate-100 pt-4 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500">Sous-total articles cash :</span>
                      <span className="font-bold text-[#0B1528]">
                        {displayPrice(cashTotalDA)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500">
                        Frais de livraison (Wilaya {wilayaShort}) :
                      </span>
                      <span className="font-bold text-emerald-700">Gratuite (Offerte)</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500">Majoration ou intérêts :</span>
                      <span className="font-bold text-emerald-700">0 DA (Garanti 0%)</span>
                    </div>
                  </div>

                  {/* Total net à payer */}
                  <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <span className="block text-xs font-extrabold uppercase tracking-wider text-[#0B1528]">
                          TOTAL NET À PAYER
                        </span>
                        <span className="block text-[11px] text-slate-400">
                          {isEuroMode
                            ? `Affiché en Euros (€) • ≈ ${formatPriceDA(cashTotalDA)}`
                            : `TTC • ≈ ${formatPriceEURFromDA(cashTotalDA)}`}
                        </span>
                      </div>
                      <span className="text-2xl font-black tracking-tight text-emerald-700">
                        {displayPrice(cashTotalDA)}
                      </span>
                    </div>

                    <p className="flex items-start gap-1.5 border-t border-slate-200/70 pt-2.5 text-[11px] text-slate-500">
                      <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span>
                        Facture officielle avec TVA et garantie (jusqu&apos;à 24 mois selon la marque)
                        fournies à la livraison.
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              {/* NOS ENGAGEMENTS SÉCURITÉ */}
              <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs space-y-3.5">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0B1528]">
                  <ShieldCheck className="h-4 w-4 text-slate-500" />
                  <span>NOS ENGAGEMENTS SÉCURITÉ</span>
                </div>

                <ul className="space-y-3 text-xs leading-relaxed text-slate-600">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>
                      <strong className="text-[#0B1528]">Garantie jusqu&apos;à 24 mois</strong>{" "}
                      (pour les marques officielles en Algérie, 12 mois autres marques) avec bon
                      cacheté.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <PackageCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>
                      <strong className="text-[#0B1528]">Contrôle &amp; Déballage physique</strong>{" "}
                      obligatoire devant le transporteur avant tout règlement.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Headphones className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>
                      <strong className="text-[#0B1528]">Service client direct :</strong>{" "}
                      {BARIDIMOB_OFFICIAL_ACCOUNT.whatsappDisplay}.
                    </span>
                  </li>
                </ul>
              </div>

              {/* Carte sombre Aide WhatsApp */}
              <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#0B1528] p-4 text-white shadow-xs">
                <div>
                  <p className="text-xs font-extrabold">Besoin d&apos;aide immédiate ?</p>
                  <p className="mt-0.5 text-[11px] text-slate-300">
                    Notre conseiller commande Cash est en ligne
                  </p>
                </div>
                <a
                  href={BARIDIMOB_OFFICIAL_ACCOUNT.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-500 transition-colors"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </aside>
          </form>
        )}
      </div>
    </div>
  );
}

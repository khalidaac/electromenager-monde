"use client";

import React, { useMemo, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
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
  PackageCheck,
  Phone,
  ShieldCheck,
  ShoppingCart,
  Truck,
  Upload,
  User,
  X,
} from "lucide-react";
import { Link, useRouter } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { useStore } from "@/context/StoreContext";
import {
  formatLocalizedEUR,
  formatLocalizedPriceDA,
  getLocalizedPaymentMethodLabel,
  localizeProduct,
  localizeWilaya,
} from "@/lib/i18n/localize";
import {
  BARIDIMOB_OFFICIAL_ACCOUNT,
  DEFAULT_WILAYA,
  WILAYAS_ALGERIE,
  formatWilayaShort,
} from "@/data/wilayas";
import {
  submitConfirmedOrder,
  type EdahabiaPayerInfo,
  type PaypalPayerInfo,
  type VisaPayerInfo,
} from "@/data/orderConfirmation";
import {
  CheckoutAccountBanner,
  useCheckoutAccountPrefill,
} from "./CheckoutAccountSection";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { buildOrderHelpWhatsAppUrl } from "@/lib/whatsapp";
import {
  convertDAToEUR,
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
  const locale = useLocale() as AppLocale;
  const t = useTranslations("Checkout");
  const tCommon = useTranslations("Common");
  const tConf = useTranslations("Confirmation");
  const tCart = useTranslations("Cart");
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
  const {
    user,
    selectedAddressId,
    handleSelectAddress,
    saveToAccount,
    setSaveToAccount,
    persistExtraAddressAfterOrder,
  } = useCheckoutAccountPrefill({
    fullName,
    phone,
    wilaya,
    commune,
    address,
    instructions,
    setFullName,
    setPhone,
    setWilaya,
    setCommune,
    setAddress,
    setInstructions,
  });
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
  const [isSubmitting, setIsSubmitting] = useState(false);
  const pendingOrderRef = useRef<string | null>(null);
  const [submittedOrder] = useState<SubmittedCashOrder | null>(null);

  const isEuroMode = isEuroPaymentMethod(paymentMethod);
  const displayDA = (amountDA: number) => formatLocalizedPriceDA(amountDA, locale);
  const displayEUR = (amountDA: number) =>
    formatLocalizedEUR(convertDAToEUR(amountDA), locale);
  const displayPrice = (amountDA: number) =>
    isEuroMode ? displayEUR(amountDA) : displayDA(amountDA);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const wilayaShort = useMemo(
    () => formatWilayaShort(localizeWilaya(wilaya, locale)),
    [wilaya, locale]
  );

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setFormError(null);

    if (cashItems.length === 0) {
      setFormError(t("emptyCartError"));
      return;
    }

    if (!validatePhoneOrInternational(phone, isEuroMode)) {
      setFormError(
        isEuroMode ? t("invalidIntlPhoneError") : t("invalidPhoneError")
      );
      return;
    }

    if (paymentMethod === "baridimob") {
      const baridiErr = validateBaridiMobPayerInfo(baridimobPayer, locale);
      if (baridiErr) {
        setFormError(baridiErr);
        return;
      }
    } else if (paymentMethod === "edahabia") {
      const edhErr = validateEdahabiaPayerInfo(edahabiaPayer, locale);
      if (edhErr) {
        setFormError(edhErr);
        return;
      }
    } else if (paymentMethod === "visa") {
      const visaErr = validateVisaPayerInfo(visaPayer, locale);
      if (visaErr) {
        setFormError(visaErr);
        return;
      }
    } else if (paymentMethod === "paypal") {
      const ppErr = validatePaypalPayerInfo(paypalPayer, locale);
      if (ppErr) {
        setFormError(ppErr);
        return;
      }
    }

    const year = new Date().getFullYear();
    if (!pendingOrderRef.current) {
      const refSuffix = Date.now().toString().slice(-6);
      pendingOrderRef.current = `CMD-CASH-${year}-${refSuffix}`;
    }
    const totalEUR = isEuroMode ? convertDAToEUR(cashTotalDA) : undefined;

    setIsSubmitting(true);
    const submitRes = await submitConfirmedOrder({
      formula: 1,
      reference: pendingOrderRef.current,
      createdAtISO: new Date().toISOString(),
      fullName: fullName.trim(),
      phone: phone.trim(),
      email: user?.email ?? undefined,
      saveToAccount,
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

    if (!submitRes.ok) {
      setFormError(submitRes.error || t("emptyCartError"));
      setIsSubmitting(false);
      return;
    }

    pendingOrderRef.current = null;
    void persistExtraAddressAfterOrder();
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
                {t("cashTitle")}
              </h1>
              <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                {t("cashBadge")}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Contenu principal */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {submittedOrder ? (
          <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 space-y-6">
            <div className="flex flex-col items-center text-center space-y-3 border-b border-slate-100 pb-6">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <CheckCircle2 className="h-9 w-9" />
              </div>
              <span className="rounded-full bg-[#0B1528] px-3 py-1 text-[11px] font-extrabold tracking-wider text-white" dir="ltr">
                {tConf("orderNumberChip")} {submittedOrder.reference}
              </span>
              <h2 className="text-2xl font-black text-[#0B1528]">
                {tConf("title")}
              </h2>
              <p className="max-w-xl text-sm text-slate-600">
                {tConf("subtitle")}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-4 space-y-1.5 text-xs">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {t("customerInfoTitle")}
                </span>
                <p className="font-bold text-[#0B1528]">{submittedOrder.fullName}</p>
                <p className="text-slate-600" dir="ltr">{submittedOrder.phone}</p>
                <p className="text-slate-700">
                  {submittedOrder.address}, {submittedOrder.commune}
                </p>
                <p className="font-semibold text-emerald-700">
                  {localizeWilaya(submittedOrder.wilaya, locale)}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-4 space-y-2 text-xs">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {t("paymentMethodTitle")}
                </span>
                <p className="font-bold text-[#0B1528]">
                  {getLocalizedPaymentMethodLabel(submittedOrder.paymentMethod, locale)}
                </p>
                {submittedOrder.receiptFileName && (
                  <p className="text-[11px] font-medium text-emerald-700">
                    {tConf("receiptAttached", { file: submittedOrder.receiptFileName })}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              {remainingOtherCount > 0 && (
                <Link
                  href="/panier"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0B1528] px-5 py-3 text-xs font-bold text-white hover:bg-slate-800"
                >
                  <span>{tConf("finalizeOther", { count: remainingOtherCount })}</span>
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                </Link>
              )}
              <Link
                href="/categories"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-xs font-bold text-white hover:bg-emerald-700"
              >
                <span>{tConf("continueShopping")}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </Link>
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-xs font-bold text-[#0B1528] hover:bg-slate-50"
              >
                <span>{tConf("backHomeCta")}</span>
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
              {t("cashEmptyTitle")}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
              {t("cashEmptyBody")}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/panier"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
              >
                <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
                <span>{tConf("viewCart")}</span>
              </Link>
              <Link
                href="/categories"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-bold text-[#0B1528] hover:bg-slate-50"
              >
                <span>{t("exploreCatalog")}</span>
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
                        {t("customerInfoTitle")}
                      </h2>
                      <Truck className="h-4 w-4 text-emerald-600 shrink-0" />
                    </div>
                    <p className="text-xs text-slate-500">
                      {t("customerInfoSub")}
                    </p>
                  </div>
                </div>

                <div className="mt-5">
                  <CheckoutAccountBanner
                    selectedAddressId={selectedAddressId}
                    onSelectAddress={handleSelectAddress}
                    saveToAccount={saveToAccount}
                    onToggleSaveToAccount={setSaveToAccount}
                  />
                </div>

                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {/* Nom et Prénom */}
                  <div>
                    <label
                      htmlFor="cash-fullname"
                      className="mb-1.5 block text-xs font-bold text-[#0B1528]"
                    >
                      {t("fullName")} <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <User className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="cash-fullname"
                        required
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder={t("fullNamePlaceholder")}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3 ps-10 pe-3.5 text-sm font-medium text-[#0B1528] placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Numéro de téléphone */}
                  <div>
                    <label
                      htmlFor="cash-phone"
                      className="mb-1.5 block text-xs font-bold text-[#0B1528]"
                    >
                      {isEuroMode ? t("algOrIntlPhone") : t("algPhone")}{" "}
                      <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Phone className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="cash-phone"
                        required
                        type="tel"
                        dir="ltr"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder={isEuroMode ? "+33 6 12 34 56 78 / 0550 12 34 56" : "0550 12 34 56"}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3 ps-10 pe-3.5 text-sm font-medium text-[#0B1528] placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none"
                      />
                    </div>
                    <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-slate-500">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span>{t("advisorCallHint")}</span>
                    </p>
                  </div>

                  {/* Wilaya de destination */}
                  <div>
                    <label
                      htmlFor="cash-wilaya"
                      className="mb-1.5 block text-xs font-bold text-[#0B1528]"
                    >
                      {t("wilaya")} <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <MapPin className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <select
                        id="cash-wilaya"
                        value={wilaya}
                        onChange={(e) => setWilaya(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3 ps-10 pe-8 text-sm font-medium text-[#0B1528] focus:border-emerald-600 focus:bg-white focus:outline-none"
                      >
                        {WILAYAS_ALGERIE.map((w) => (
                          <option key={w} value={w}>
                            {localizeWilaya(w, locale)}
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
                      {t("commune")} <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Building2 className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="cash-commune"
                        required
                        type="text"
                        value={commune}
                        onChange={(e) => setCommune(e.target.value)}
                        placeholder={t("communePlaceholder")}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3 ps-10 pe-3.5 text-sm font-medium text-[#0B1528] placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Adresse complète */}
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="cash-address"
                      className="mb-1.5 block text-xs font-bold text-[#0B1528]"
                    >
                      {t("address")} <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <MapPin className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="cash-address"
                        required
                        type="text"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder={t("addressPlaceholder")}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3 ps-10 pe-3.5 text-sm font-medium text-[#0B1528] placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Instructions complémentaires */}
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="cash-instructions"
                      className="mb-1.5 block text-xs font-bold text-[#0B1528]"
                    >
                      {t("instructions")}{" "}
                      <span className="font-medium text-slate-400">{t("optionalTag")}</span>
                    </label>
                    <textarea
                      id="cash-instructions"
                      rows={3}
                      value={instructions}
                      onChange={(e) => setInstructions(e.target.value)}
                      placeholder={t("instructionsPlaceholder")}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-3 text-sm font-medium text-[#0B1528] placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                {/* Bandeau Engagement Qualité */}
                <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-emerald-200/80 bg-emerald-50/70 px-4 py-3 text-xs leading-relaxed text-slate-700">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <p>
                    <strong className="text-emerald-800">
                      {t("engagementTitle")}
                    </strong>{" "}
                    {t("engagementBody")}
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
                      {t("cashPayStepTitle")}
                    </h2>
                    <p className="text-xs text-slate-500">
                      {t("cashPayStepSub")}
                    </p>
                  </div>
                </div>

                <div className="mt-5 space-y-5">
                  {/* Étape 2A : Choix principal — À la livraison VS Maintenant en ligne */}
                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("cod")}
                      className={`flex items-start gap-3 rounded-2xl p-4 text-start transition-all cursor-pointer ${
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
                          {t("cashPayDeliveryTitle")}
                        </span>
                        <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                          {t("cashPayDeliveryDesc")}
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod(lastOnlineMethod)}
                      className={`flex items-start gap-3 rounded-2xl p-4 text-start transition-all cursor-pointer ${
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
                            {t("cashPayNowTitle")}
                          </span>
                          <CreditCard className="h-4 w-4 shrink-0 text-emerald-600" />
                        </div>
                        <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                          {t("cashPayNowDesc")}
                        </p>
                      </div>
                    </button>
                  </div>

                  {/* Contenu conditionnel selon le choix principal */}
                  {paymentMethod === "cod" ? (
                    <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/35 p-4 space-y-2.5">
                      <p className="text-xs font-extrabold text-[#0B1528]">
                        {t("cashCodSelectedTitle")}
                      </p>
                      <p className="text-xs leading-relaxed text-slate-600">
                        {t("cashCodSelectedBody", { amount: displayDA(cashTotalDA) })}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5">
                      <div>
                        <p className="text-xs font-extrabold uppercase tracking-wider text-[#0B1528]">
                          {t("cashImmediateChooseTitle")}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          {t("cashImmediateChooseSub")}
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
                          className={`flex items-center gap-3 rounded-xl border p-3 text-start transition-all cursor-pointer ${
                            paymentMethod === "baridimob"
                              ? "border-2 border-emerald-600 bg-white shadow-2xs"
                              : "border-slate-200 bg-white/80 hover:border-slate-300"
                          }`}
                        >
                          <img
                            src="https://ik.imagekit.io/vcnui50e1l/images/baridimob.jpg"
                            alt="BaridiMob / CCP"
                            className="h-9 w-9 shrink-0 rounded-lg border border-slate-200 bg-white object-contain p-0.5"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-extrabold text-[#0B1528]">
                              {t("cashBaridiMob")}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {t("cashAlgeriaLabel", { amount: displayDA(cashTotalDA) })}
                            </p>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setLastOnlineMethod("edahabia");
                            setPaymentMethod("edahabia");
                          }}
                          className={`flex items-center gap-3 rounded-xl border p-3 text-start transition-all cursor-pointer ${
                            paymentMethod === "edahabia"
                              ? "border-2 border-amber-500 bg-white shadow-2xs"
                              : "border-slate-200 bg-white/80 hover:border-slate-300"
                          }`}
                        >
                          <img
                            src="https://ik.imagekit.io/vcnui50e1l/images/cib-edahabia.png"
                            alt="Edahabia"
                            className="h-9 w-9 shrink-0 rounded-lg border border-slate-200 bg-white object-contain p-0.5"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-extrabold text-[#0B1528]">
                              {t("cashEdahabia")}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {t("cashAlgeriaPosteLabel", { amount: displayDA(cashTotalDA) })}
                            </p>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setLastOnlineMethod("visa");
                            setPaymentMethod("visa");
                          }}
                          className={`flex items-center gap-3 rounded-xl border p-3 text-start transition-all cursor-pointer ${
                            paymentMethod === "visa"
                              ? "border-2 border-sky-600 bg-white shadow-2xs"
                              : "border-slate-200 bg-white/80 hover:border-slate-300"
                          }`}
                        >
                          <img
                            src="https://ik.imagekit.io/vcnui50e1l/images/visa.png"
                            alt="Visa"
                            className="h-9 w-9 shrink-0 rounded-lg border border-slate-200 bg-white object-contain p-0.5"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-extrabold text-[#0B1528]">
                              {t("cashVisaForeign")}
                            </p>
                            <p className="text-[11px] font-bold text-sky-700">
                              {t("cashInEurLabel", { amount: displayEUR(cashTotalDA) })}
                            </p>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setLastOnlineMethod("paypal");
                            setPaymentMethod("paypal");
                          }}
                          className={`flex items-center gap-3 rounded-xl border p-3 text-start transition-all cursor-pointer ${
                            paymentMethod === "paypal"
                              ? "border-2 border-indigo-600 bg-white shadow-2xs"
                              : "border-slate-200 bg-white/80 hover:border-slate-300"
                          }`}
                        >
                          <img
                            src="https://ik.imagekit.io/vcnui50e1l/images/paypal.png"
                            alt="PayPal"
                            className="h-9 w-9 shrink-0 rounded-lg border border-slate-200 bg-white object-contain p-1"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-extrabold text-[#0B1528]">
                              {t("cashPaypalForeign")}
                            </p>
                            <p className="text-[11px] font-bold text-indigo-700">
                              {t("cashInEurLabel", { amount: displayEUR(cashTotalDA) })}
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
                                {t("officialRipTitle")}
                              </span>
                              <div className="mt-1 flex items-center justify-between gap-2">
                                <span className="font-mono text-xs font-extrabold text-[#0B1528] sm:text-sm" dir="ltr">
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
                                      <span>{t("copied")}</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="h-3 w-3" />
                                      <span>{t("copy")}</span>
                                    </>
                                  )}
                                </button>
                              </div>
                              <span className="mt-1 block text-[11px] font-semibold text-slate-600">
                                {t("baridiKey", { cle: BARIDIMOB_OFFICIAL_ACCOUNT.cle })}
                              </span>
                            </div>

                            <div className="rounded-xl border border-slate-200/80 bg-white p-3.5">
                              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                {t("officialHolderTitle")}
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
                                {t("uploadReceiptTitle")}
                              </p>
                              <p className="mt-0.5 text-[11px] text-slate-500">
                                {t("uploadReceiptSub", {
                                  phone: BARIDIMOB_OFFICIAL_ACCOUNT.whatsappDisplay,
                                })}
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
                                <span>{t("uploadReceiptBtn")}</span>
                              </button>

                              {receiptFileName && (
                                <span className="inline-flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800">
                                  <span className="max-w-[200px] truncate">{receiptFileName}</span>
                                  <button
                                    type="button"
                                    onClick={handleClearReceipt}
                                    aria-label={t("removeFileAria")}
                                    className="rounded p-0.5 text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                                  >
                                    <X className="h-3.5 w-3.5" />
                                  </button>
                                </span>
                              )}
                            </div>

                            <p className="flex items-center gap-1.5 text-[11px] text-slate-500">
                              <Info className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                              <span>{t("baridiInitialStatus")}</span>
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
              <section className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs space-y-4 sm:p-6">
                {formError && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
                    {formError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B7A4B] px-4 py-3.5 text-center text-sm font-extrabold text-white shadow-sm transition-colors hover:bg-[#09643D] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer sm:gap-2.5 sm:px-6 sm:py-4 sm:text-base"
                >
                  <span>
                    {isSubmitting
                      ? locale === "ar"
                        ? "جاري تسجيل الطلب..."
                        : locale === "en"
                          ? "Submitting order..."
                          : "Enregistrement de la commande..."
                      : t("cashConfirmBtn", { amount: displayPrice(cashTotalDA) })}
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 sm:h-5 sm:w-5 rtl:rotate-180" />
                </button>

                <p className="flex items-start gap-2 text-[11px] leading-relaxed text-slate-500">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{t("cashConfirmTerms")}</span>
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
                      {t("cashSummaryTitle")}
                    </h2>
                  </div>
                  <span className="rounded-full bg-[#0B1528] px-3 py-1 text-[11px] font-bold text-white shrink-0">
                    {tCart("itemsCount", { count: cashCount })}
                  </span>
                </div>

                <div className="p-5 space-y-5">
                  {/* Liste des articles */}
                  <div className="divide-y divide-slate-100">
                    {cashItems.map((item) => {
                      const lp = localizeProduct(item.product, locale);
                      return (
                        <div
                          key={`${item.product.id}-${item.selectedColor ?? ""}`}
                          className="flex items-start gap-3 py-3 first:pt-0 last:pb-0"
                        >
                          <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-slate-100 bg-[#F4F7FA]">
                            <img
                              src={item.product.image}
                              alt={lp.name}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                              {t("officialBrandSuffix", { brand: item.product.brand })}
                            </span>
                            <Link
                              href={`/produits/${item.product.slug}`}
                              className="line-clamp-2 text-xs font-extrabold text-[#0B1528] hover:text-emerald-700"
                            >
                              {lp.name}
                            </Link>
                            <span className="mt-0.5 block truncate font-mono text-[10px] text-slate-400" dir="ltr">
                              {t("refShort", { ref: item.product.id.toUpperCase() })}
                              {item.selectedColor ? ` • ${item.selectedColor}` : ""}
                            </span>
                            <div className="mt-2 flex items-center justify-between gap-2">
                              <span className="rounded bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                                {t("cashFormulaTag")}
                              </span>
                              <div className="text-end">
                                <span className="block text-[10px] text-slate-400">
                                  {t("qtyShort", { qty: item.quantity })}
                                </span>
                                <span className="text-sm font-black text-[#0B1528]">
                                  {displayPrice(item.product.priceDA * item.quantity)}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Détail des coûts */}
                  <div className="space-y-2 border-t border-slate-100 pt-4 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500">{t("cashSubtotalLabel")}</span>
                      <span className="font-bold text-[#0B1528]">
                        {displayPrice(cashTotalDA)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500">
                        {t("cashDeliveryFeeLabel", { wilaya: wilayaShort })}
                      </span>
                      <span className="font-bold text-emerald-700">{t("freeLabel")}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500">{t("cashSurchargeLabel")}</span>
                      <span className="font-bold text-emerald-700">{t("zeroInterestTag")}</span>
                    </div>
                  </div>

                  {/* Total net à payer */}
                  <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <span className="block text-xs font-extrabold uppercase tracking-wider text-[#0B1528]">
                          {t("cashNetTitle")}
                        </span>
                        <span className="block text-[11px] text-slate-400">
                          {isEuroMode
                            ? t("cashShownInEur", { amount: displayDA(cashTotalDA) })
                            : t("cashTtcApproxEur", { amount: displayEUR(cashTotalDA) })}
                        </span>
                      </div>
                      <span className="shrink-0 text-xl font-black tracking-tight text-emerald-700 sm:text-2xl">
                        {displayPrice(cashTotalDA)}
                      </span>
                    </div>

                    <p className="flex items-start gap-1.5 border-t border-slate-200/70 pt-2.5 text-[11px] text-slate-500">
                      <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span>{t("cashInvoiceNote")}</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* NOS ENGAGEMENTS SÉCURITÉ */}
              <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs space-y-3.5">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0B1528]">
                  <ShieldCheck className="h-4 w-4 text-slate-500" />
                  <span>{t("securityTitle")}</span>
                </div>

                <ul className="space-y-3 text-xs leading-relaxed text-slate-600">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>
                      <strong className="text-[#0B1528]">{t("warrantyTitle")}</strong>{" "}
                      {t("warrantyBody")}
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <PackageCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>
                      <strong className="text-[#0B1528]">{t("unpackTitle")}</strong>{" "}
                      {t("unpackBody")}
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Headphones className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>
                      <strong className="text-[#0B1528]">{t("directSupportTitle")}</strong>{" "}
                      <span dir="ltr">{BARIDIMOB_OFFICIAL_ACCOUNT.whatsappDisplay}</span>.
                    </span>
                  </li>
                </ul>
              </div>

              {/* Carte Aide WhatsApp */}
              <div className="space-y-3 rounded-2xl bg-[#0B1528] p-4 text-white shadow-xs">
                <div>
                  <p className="text-xs font-extrabold">{t("needHelpTitle")}</p>
                  <p className="mt-0.5 text-[11px] text-slate-300">
                    {t("needHelpCashSub")}
                  </p>
                </div>
                <a
                  href={buildOrderHelpWhatsAppUrl({
                    locale,
                    stage: "checkout_cash",
                    items: cashItems.map((item) => ({
                      name: localizeProduct(item.product, locale).name,
                      quantity: item.quantity,
                    })),
                    totalLabel: formatLocalizedPriceDA(cashTotalDA, locale),
                    wilaya: localizeWilaya(wilaya, locale),
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-3.5 py-2.5 text-center text-xs font-bold text-white transition-colors hover:bg-[#1EBE5D]"
                >
                  <WhatsAppIcon className="h-4.5 w-4.5 shrink-0" />
                  <span>{tCommon("orderHelpWhatsappCta")}</span>
                </a>
              </div>
            </aside>
          </form>
        )}
      </div>
    </div>
  );
}

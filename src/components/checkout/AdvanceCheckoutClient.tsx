"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Headphones,
  Lock,
  MapPin,
  PackageCheck,
  Phone,
  ShieldCheck,
  ShoppingCart,
  Truck,
  User,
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
  computeAdvanceDeposit,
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
  const locale = useLocale() as AppLocale;
  const t = useTranslations("Checkout");
  const tCommon = useTranslations("Common");
  const tConf = useTranslations("Confirmation");
  const tCart = useTranslations("Cart");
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
    return d.toLocaleDateString(
      locale === "ar" ? "ar-DZ" : locale === "en" ? "en-GB" : "fr-FR",
      {
        day: "2-digit",
        month: "long",
        year: "numeric",
      }
    );
  }, [locale]);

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
  const [isSubmitting, setIsSubmitting] = useState(false);
  const pendingOrderRef = useRef<string | null>(null);

  const [formError, setFormError] = useState<string | null>(null);
  const [submittedOrder] = useState<SubmittedAdvanceOrder | null>(null);

  const isEuroMode = isEuroPaymentMethod(advanceMethod);
  const isBalanceEuroMode =
    balanceMethod === "cod_visa" || balanceMethod === "cod_paypal";
  const anyEuroMode = isEuroMode || isBalanceEuroMode;
  const displayDA = (amountDA: number) => formatLocalizedPriceDA(amountDA, locale);
  const displayEUR = (amountDA: number) =>
    formatLocalizedEUR(convertDAToEUR(amountDA), locale);
  const displayPrice = (amountDA: number) =>
    isEuroMode ? displayEUR(amountDA) : displayDA(amountDA);
  const displayRestPrice = (amountDA: number) =>
    anyEuroMode ? displayEUR(amountDA) : displayDA(amountDA);

  const wilayaShort = useMemo(
    () => formatWilayaShort(localizeWilaya(wilaya, locale)),
    [wilaya, locale]
  );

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setFormError(null);

    if (advanceItems.length === 0) {
      setFormError(t("emptyCartError"));
      return;
    }

    if (parsedAdvanceDA <= 0 || parsedAdvanceDA > advanceTotalDA) {
      setFormError(
        t("advInvalidAmount", { max: displayDA(advanceTotalDA) })
      );
      return;
    }

    if (!validatePhoneOrInternational(phone, anyEuroMode)) {
      setFormError(
        anyEuroMode ? t("invalidIntlPhoneError") : t("invalidPhoneError")
      );
      return;
    }

    if (advanceMethod === "baridimob") {
      const baridiErr = validateBaridiMobPayerInfo(baridimobPayer, locale);
      if (baridiErr) {
        setFormError(baridiErr);
        return;
      }
    } else if (advanceMethod === "edahabia") {
      const edhErr = validateEdahabiaPayerInfo(edahabiaPayer, locale);
      if (edhErr) {
        setFormError(edhErr);
        return;
      }
    } else if (advanceMethod === "visa") {
      const visaErr = validateVisaPayerInfo(visaPayer, locale);
      if (visaErr) {
        setFormError(visaErr);
        return;
      }
    } else if (advanceMethod === "paypal") {
      const ppErr = validatePaypalPayerInfo(paypalPayer, locale);
      if (ppErr) {
        setFormError(ppErr);
        return;
      }
    }

    const year = new Date().getFullYear();
    if (!pendingOrderRef.current) {
      const refSuffix = Date.now().toString().slice(-6);
      pendingOrderRef.current = `CMD-AV-${year}-${refSuffix}`;
    }

    setIsSubmitting(true);
    const submitRes = await submitConfirmedOrder({
      formula: 2,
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

    if (!submitRes.ok) {
      setFormError(submitRes.error || t("emptyCartError"));
      setIsSubmitting(false);
      return;
    }

    pendingOrderRef.current = null;
    void persistExtraAddressAfterOrder();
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
      const lp = localizeProduct(advanceItems[0].product, locale);
      return t("advSelectionSingle", {
        name: lp.name,
        total: displayDA(advanceTotalDA),
      });
    }
    return t("advSelectionMulti", {
      count: advanceCount,
      total: displayDA(advanceTotalDA),
    });
  }, [advanceCount, advanceItems, advanceTotalDA, locale, t]);

  return (
    <div className="bg-[#F8FAFC] min-h-[75vh]">
      {/* Bandeau titre blanc + indicateur d'étapes amélioré */}
      <div className="border-b border-slate-200/80 bg-white py-5">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-black tracking-tight text-[#0B1528] sm:text-3xl">
                {t("advanceTitle")}
              </h1>
              <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                {t("advanceBadge")}
              </span>
            </div>
          </div>

          {/* Mini barre de progression */}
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
                <span>{t("stepDelivery")}</span>
              </span>
              <span className="text-slate-300 rtl:rotate-180">→</span>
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
                <span>{t("advStep2Short", { amount: displayPrice(advanceDepositTotalDA) })}</span>
              </span>
              <span className="text-slate-300 rtl:rotate-180">→</span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50/60 px-3 py-1 text-emerald-800">
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-600 text-[10px] font-bold text-white">
                  3
                </span>
                <span>{t("advStep3Short", { amount: displayRestPrice(advanceRestTotalDA) })}</span>
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Contenu principal */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {submittedOrder ? (
          <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 space-y-6">
            <div className="flex flex-col items-center border-b border-slate-100 pb-6 text-center space-y-3">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <CheckCircle2 className="h-9 w-9" />
              </div>
              <span className="rounded-full bg-[#0B1528] px-3 py-1 text-[11px] font-extrabold tracking-wider text-white" dir="ltr">
                {submittedOrder.reference}
              </span>
              <h2 className="text-2xl font-black text-[#0B1528]">
                {tConf("title")}
              </h2>
              <p className="max-w-xl text-sm text-slate-600">
                {tConf("subtitle")}
              </p>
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
        ) : advanceItems.length === 0 ? (
          /* Panier Formule 2 vide */
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center shadow-2xs">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <ShoppingCart className="h-7 w-7" />
            </div>
            <h2 className="mt-4 text-xl font-extrabold text-[#0B1528]">
              {t("advanceEmptyTitle")}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
              {t("advanceEmptyBody")}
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
                  <div>
                    <label
                      htmlFor="av-fullname"
                      className="mb-1.5 block text-xs font-bold text-[#0B1528]"
                    >
                      {t("fullName")} <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <User className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="av-fullname"
                        required
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder={t("fullNamePlaceholder")}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3 ps-10 pe-3.5 text-sm font-medium text-[#0B1528] placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="av-phone"
                      className="mb-1.5 block text-xs font-bold text-[#0B1528]"
                    >
                      {anyEuroMode ? t("algOrIntlPhone") : t("algPhone")}{" "}
                      <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Phone className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="av-phone"
                        required
                        type="tel"
                        dir="ltr"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder={anyEuroMode ? "+33 6 12 34 56 78 / 0550 12 34 56" : "0550 12 34 56"}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3 ps-10 pe-3.5 text-sm font-medium text-[#0B1528] placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none"
                      />
                    </div>
                    <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-slate-500">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span>{t("advisorCallHint")}</span>
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="av-wilaya"
                      className="mb-1.5 block text-xs font-bold text-[#0B1528]"
                    >
                      {t("wilaya")} <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <MapPin className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <select
                        id="av-wilaya"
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

                  <div>
                    <label
                      htmlFor="av-commune"
                      className="mb-1.5 block text-xs font-bold text-[#0B1528]"
                    >
                      {t("commune")} <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Building2 className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="av-commune"
                        required
                        type="text"
                        value={commune}
                        onChange={(e) => setCommune(e.target.value)}
                        placeholder={t("communePlaceholder")}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3 ps-10 pe-3.5 text-sm font-medium text-[#0B1528] placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="av-address"
                      className="mb-1.5 block text-xs font-bold text-[#0B1528]"
                    >
                      {t("address")} <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <MapPin className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="av-address"
                        required
                        type="text"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder={t("addressPlaceholder")}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3 ps-10 pe-3.5 text-sm font-medium text-[#0B1528] placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="av-instructions"
                      className="mb-1.5 block text-xs font-bold text-[#0B1528]"
                    >
                      {t("instructions")}{" "}
                      <span className="font-medium text-slate-400">{t("optionalTag")}</span>
                    </label>
                    <textarea
                      id="av-instructions"
                      rows={3}
                      value={instructions}
                      onChange={(e) => setInstructions(e.target.value)}
                      placeholder={t("instructionsPlaceholder")}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-3 text-sm font-medium text-[#0B1528] placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-emerald-200/80 bg-emerald-50/70 px-4 py-3 text-xs leading-relaxed text-slate-700">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <p>
                    <strong className="text-emerald-800">
                      {t("engagementTitle")}
                    </strong>{" "}
                    {t("engagementBodyDeliveryCheck")}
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
                        {t("advSection2Title")}
                      </h2>
                      <p className="text-xs text-slate-500">
                        {t("advSection2Sub")}
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-extrabold text-emerald-700 shrink-0">
                    {t("advBadgeChip", { amount: displayPrice(advanceDepositTotalDA) })}
                  </span>
                </div>

                {/* Encadré montant libre + choix rapide */}
                <div className="rounded-2xl border border-emerald-200/80 bg-gradient-to-r from-emerald-50/80 to-emerald-50/40 p-5 space-y-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                        <Calendar className="h-3.5 w-3.5" />
                        {t("advBannerKicker", { date: dueDateLabel.toUpperCase() })}
                      </span>
                      <p className="mt-1 text-3xl font-black tracking-tight text-emerald-700">
                        {displayPrice(advanceDepositTotalDA)}
                      </p>
                      <p className="mt-0.5 text-[11px] font-semibold text-slate-500">
                        {isEuroMode
                          ? t("advEquivalentDa", { amount: displayDA(advanceDepositTotalDA) })
                          : t("advEquivalentEur", { amount: displayEUR(advanceDepositTotalDA) })}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-end shrink-0">
                      <span className="inline-block rounded-lg border border-emerald-200 bg-white px-3 py-1 text-[11px] font-bold text-emerald-700 shadow-2xs">
                        {t("advNoMinimum")}
                      </span>
                      <span className="inline-block rounded-lg border border-slate-200 bg-white px-3 py-1 text-[11px] font-semibold text-slate-600">
                        {t("advMaxDelayChip")}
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
                        {t("advInputQuestion")}
                      </label>
                      <div className="relative w-full sm:w-56">
                        <input
                          id="av-custom-amount"
                          type="number"
                          dir="ltr"
                          min={1}
                          max={advanceTotalDA}
                          step={500}
                          value={customAdvanceInput}
                          onChange={(e) => setCustomAdvanceInput(e.target.value)}
                          className="w-full rounded-xl border border-emerald-300 bg-emerald-50/30 py-2.5 ps-3.5 pe-12 text-sm font-extrabold text-[#0B1528] focus:border-emerald-600 focus:bg-white focus:outline-none"
                        />
                        <span className="pointer-events-none absolute end-3.5 top-1/2 -translate-y-1/2 text-xs font-extrabold text-emerald-700">
                          {locale === "ar" ? "دج" : locale === "en" ? "DZD" : "DA"}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="font-semibold text-slate-500">{t("advQuickSuggestions")}</span>
                      {[
                        { label: formatLocalizedPriceDA(5000, locale), val: 5000 },
                        { label: formatLocalizedPriceDA(10000, locale), val: 10000 },
                        { label: formatLocalizedPriceDA(20000, locale), val: 20000 },
                        { label: "25 %", val: Math.round((advanceTotalDA * 0.25) / 500) * 500 },
                        { label: "50 %", val: Math.round((advanceTotalDA * 0.5) / 500) * 500 },
                      ]
                        .filter((opt) => opt.val > 0 && opt.val <= advanceTotalDA)
                        .map((opt) => (
                          <button
                            key={opt.val}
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
                      {t("advSelectionNote", {
                        selection: selectionSummaryLabel,
                        rest: displayRestPrice(advanceRestTotalDA),
                        date: dueDateLabel,
                      })}
                    </p>
                  </div>
                </div>

                {/* Sélecteur des 4 moyens de paiement de l'avance */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setAdvanceMethod("baridimob")}
                    className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 text-start transition-all cursor-pointer ${
                      advanceMethod === "baridimob"
                        ? "border-2 border-emerald-600 bg-emerald-50/40"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <img
                        src="https://ik.imagekit.io/vcnui50e1l/images/baridimob.jpg"
                        alt="BaridiMob / CCP"
                        className="h-9 w-9 shrink-0 rounded-lg border border-slate-200 bg-white object-contain p-0.5"
                      />
                      <div>
                        <p className="text-xs font-extrabold text-[#0B1528]">{t("cashBaridiMob")}</p>
                        <p className="text-[11px] text-slate-500">
                          {t("cashAlgeriaLabel", { amount: displayDA(advanceDepositTotalDA) })}
                        </p>
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAdvanceMethod("edahabia")}
                    className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 text-start transition-all cursor-pointer ${
                      advanceMethod === "edahabia"
                        ? "border-2 border-amber-500 bg-amber-50/40"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <img
                        src="https://ik.imagekit.io/vcnui50e1l/images/cib-edahabia.png"
                        alt="Edahabia"
                        className="h-9 w-9 shrink-0 rounded-lg border border-slate-200 bg-white object-contain p-0.5"
                      />
                      <div>
                        <p className="text-xs font-extrabold text-[#0B1528]">{t("cashEdahabia")}</p>
                        <p className="text-[11px] text-slate-500">
                          {t("cashAlgeriaPosteLabel", { amount: displayDA(advanceDepositTotalDA) })}
                        </p>
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAdvanceMethod("visa")}
                    className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 text-start transition-all cursor-pointer ${
                      advanceMethod === "visa"
                        ? "border-2 border-sky-600 bg-sky-50/40"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <img
                        src="https://ik.imagekit.io/vcnui50e1l/images/visa.png"
                        alt="Visa"
                        className="h-9 w-9 shrink-0 rounded-lg border border-slate-200 bg-white object-contain p-0.5"
                      />
                      <div>
                        <p className="text-xs font-extrabold text-[#0B1528]">{t("advVisaShort")}</p>
                        <p className="text-[11px] font-bold text-sky-700">
                          {t("cashInEurLabel", { amount: displayEUR(advanceDepositTotalDA) })}
                        </p>
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAdvanceMethod("paypal")}
                    className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 text-start transition-all cursor-pointer ${
                      advanceMethod === "paypal"
                        ? "border-2 border-indigo-600 bg-indigo-50/40"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <img
                        src="https://ik.imagekit.io/vcnui50e1l/images/paypal.png"
                        alt="PayPal"
                        className="h-9 w-9 shrink-0 rounded-lg border border-slate-200 bg-white object-contain p-1"
                      />
                      <div>
                        <p className="text-xs font-extrabold text-[#0B1528]">{t("advPaypalShort")}</p>
                        <p className="text-[11px] font-bold text-indigo-700">
                          {t("cashInEurLabel", { amount: displayEUR(advanceDepositTotalDA) })}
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
                        {t("advValidationBanner", {
                          phone: BARIDIMOB_OFFICIAL_ACCOUNT.whatsappDisplay,
                        })}
                      </span>
                    </div>
                    <a
                      href={buildOrderHelpWhatsAppUrl({
                        locale,
                        stage: "checkout_advance",
                        items: advanceItems.map((item) => ({
                          name: localizeProduct(item.product, locale).name,
                          quantity: item.quantity,
                        })),
                        totalLabel: formatLocalizedPriceDA(advanceTotalDA, locale),
                        wilaya: localizeWilaya(wilaya, locale),
                      })}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-extrabold text-emerald-700 hover:underline shrink-0"
                    >
                      <WhatsAppIcon className="h-3.5 w-3.5 text-[#25D366]" />
                      <span>{t("advWhatsappArrow")} →</span>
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
                        {t("advSection3Title")}
                      </h2>
                      <p className="text-xs text-slate-500">
                        {t("advSection3Sub", { date: dueDateLabel })}
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-extrabold text-[#0B1528] shrink-0">
                    {t("advRestChip", { amount: displayRestPrice(advanceRestTotalDA) })}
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
                              {t("advBalCashTitle")}
                            </h3>
                          </div>
                          <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                            {t("advMostPopular")}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                          {t("advBalCashDesc", { amount: displayDA(advanceRestTotalDA) })}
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
                              src="https://ik.imagekit.io/vcnui50e1l/images/baridimob.jpg"
                              alt="BaridiMob"
                              className="h-5 w-5 shrink-0 rounded-full object-contain"
                            />
                            <h3 className="text-sm font-extrabold text-[#0B1528]">
                              {t("advBalBaridiTitle")}
                            </h3>
                          </div>
                          <span className="text-[11px] font-semibold text-slate-500">
                            {t("advNoFeesTag")}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                          {t("advBalBaridiDesc", { amount: displayDA(advanceRestTotalDA) })}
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
                              src="https://ik.imagekit.io/vcnui50e1l/images/cib-edahabia.png"
                              alt="Edahabia"
                              className="h-5 w-5 shrink-0 rounded object-contain"
                            />
                            <h3 className="text-sm font-extrabold text-[#0B1528]">
                              {t("advBalEdhTitle")}
                            </h3>
                          </div>
                          <span className="text-[11px] font-semibold text-slate-500">
                            {t("advAlgeriaPosteTag")}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                          {t("advBalEdhDesc", { amount: displayDA(advanceRestTotalDA) })}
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
                              src="https://ik.imagekit.io/vcnui50e1l/images/visa.png"
                              alt="Visa"
                              className="h-5 w-6 shrink-0 rounded object-contain"
                            />
                            <h3 className="text-sm font-extrabold text-[#0B1528]">
                              {t("advBalVisaTitle")}
                            </h3>
                          </div>
                          <span className="rounded-md bg-sky-600 px-2 py-0.5 text-[10px] font-extrabold text-white">
                            {displayEUR(advanceRestTotalDA)}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                          {t("advBalVisaDesc", {
                            eur: displayEUR(advanceRestTotalDA),
                            da: displayDA(advanceRestTotalDA),
                          })}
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
                              src="https://ik.imagekit.io/vcnui50e1l/images/paypal.png"
                              alt="PayPal"
                              className="h-5 w-5 shrink-0 rounded object-contain"
                            />
                            <h3 className="text-sm font-extrabold text-[#0B1528]">
                              {t("advBalPaypalTitle")}
                            </h3>
                          </div>
                          <span className="rounded-md bg-indigo-600 px-2 py-0.5 text-[10px] font-extrabold text-white">
                            {displayEUR(advanceRestTotalDA)}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                          {t("advBalPaypalDesc", {
                            eur: displayEUR(advanceRestTotalDA),
                            da: displayDA(advanceRestTotalDA),
                          })}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <p className="flex items-center gap-1.5 pt-1 text-[11px] text-slate-500">
                  <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span>
                    {t("advZeroInterestFooter", {
                      rest: displayRestPrice(advanceRestTotalDA),
                    })}
                    {anyEuroMode ? ` (≈ ${displayDA(advanceRestTotalDA)})` : ""}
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
                  disabled={isSubmitting}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#0B7A4B] to-emerald-600 px-4 py-3.5 text-center text-sm font-extrabold tracking-wide text-white shadow-md transition-all hover:from-[#09643D] hover:to-emerald-700 hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed sm:gap-2.5 sm:px-6 sm:py-4 sm:text-base cursor-pointer"
                >
                  <Lock className="h-4 w-4 shrink-0" />
                  <span>
                    {isSubmitting
                      ? locale === "ar"
                        ? "جاري تسجيل الطلب..."
                        : locale === "en"
                          ? "Submitting order..."
                          : "Enregistrement de la commande..."
                      : t("advConfirmBtn", { amount: displayPrice(advanceDepositTotalDA) })}
                  </span>
                  <ArrowRight className="h-5 w-5 shrink-0 rtl:rotate-180" />
                </button>
                <p className="text-center text-[11px] text-slate-400">
                  {t("advStockLocked")}
                </p>
              </div>
            </div>

            {/* Colonne Droite : Récapitulatif de commande, Barre progression & Garanties */}
            <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
              <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs space-y-5">
                <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <h2 className="text-lg font-extrabold leading-snug text-[#0B1528]">
                    {t("summaryTitle")}
                  </h2>
                  <span className="shrink-0 rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold text-[#0B1528]">
                    {tCart("itemsCount", { count: advanceCount })}
                  </span>
                </div>

                {/* Liste des produits Formule 2 */}
                <div className="divide-y divide-slate-100">
                  {advanceItems.map((item) => {
                    const lp = localizeProduct(item.product, locale);
                    return (
                      <div
                        key={`${item.product.id}-${item.selectedColor ?? ""}`}
                        className="flex items-start gap-3 py-3 first:pt-0 last:pb-0"
                      >
                        <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-slate-100 bg-[#F4F7FA]">
                          <img
                            src={item.product.image}
                            alt={lp.name}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                              {item.product.brand}
                            </span>
                            <span className="text-[11px] font-semibold text-slate-500">
                              {t("qtyShort", { qty: item.quantity })}
                            </span>
                          </div>
                          <Link
                            href={`/produits/${item.product.slug}`}
                            className="line-clamp-2 text-xs font-extrabold text-[#0B1528] hover:text-emerald-700"
                          >
                            {lp.name}
                          </Link>
                          <span className="block truncate font-mono text-[10px] text-slate-400" dir="ltr">
                            {t("refShort", { ref: item.product.id.toUpperCase() })}
                            {item.selectedColor ? ` • ${item.selectedColor}` : ""}
                          </span>
                          <div className="mt-2 flex items-center justify-between gap-2">
                            <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                              {t("advFormulaChip")}
                            </span>
                            <span className="text-sm font-black text-[#0B1528]">
                              {displayPrice(item.product.priceDA * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Détail prix */}
                <div className="space-y-2 border-t border-slate-100 pt-4 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">{t("advCatalogOfficial")}</span>
                    <span className="font-bold text-[#0B1528]">
                      {displayPrice(advanceTotalDA)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">
                      {t("advDeliveryWilaya", { wilaya: wilayaShort })}
                    </span>
                    <span className="font-bold text-emerald-700">{t("freeLabel")}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">{t("advAdminFees")}</span>
                    <span className="font-bold text-emerald-700">{t("zeroFeeShort")}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">{t("advVatLegal")}</span>
                    <span className="font-bold text-[#0B1528]">{t("includedLabel")}</span>
                  </div>
                </div>

                {/* Deux boîtes : Avance requise / Reste dû */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200/80 bg-emerald-50/80 px-4 py-3">
                    <div>
                      <span className="block text-[10px] font-extrabold uppercase tracking-wider text-emerald-800">
                        {t("advInitialHeader", { method: advanceMethod.toUpperCase() })}
                      </span>
                      <span className="text-[11px] text-emerald-700">
                        {isEuroMode
                          ? t("advPayInEur", { amount: displayDA(advanceDepositTotalDA) })
                          : t("advFreeChoiceLabel")}
                      </span>
                    </div>
                    <span className="text-xl font-black text-emerald-700 shrink-0">
                      {displayPrice(advanceDepositTotalDA)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50 px-4 py-3">
                    <div>
                      <span className="block text-[10px] font-extrabold uppercase tracking-wider text-[#0B1528]">
                        {t("advRemainingHeader")}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {getLocalizedPaymentMethodLabel(balanceMethod, locale)}
                        {isBalanceEuroMode ? ` • ≈ ${displayDA(advanceRestTotalDA)}` : ""}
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
                    <span className="text-emerald-700">{t("advProgressAdv", { pct: advancePercent })}</span>
                    <span className="text-slate-500">{t("advProgressRest", { pct: restPercent })}</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                      style={{ width: `${advancePercent}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-emerald-700">
                      {t("advPaidAmount", { amount: displayPrice(advanceDepositTotalDA) })}
                    </span>
                    <span className="text-slate-500">
                      {t("advRemainingAmount", { amount: displayRestPrice(advanceRestTotalDA) })}
                    </span>
                  </div>
                  <p className="pt-1 text-center text-xs font-extrabold text-[#0B1528]">
                    {t("advTotalProductEq", { amount: displayPrice(advanceTotalDA) })}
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
                      {t("advGuaranteeBoxTitle")}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {t("advGuaranteeBoxDesc")}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
                    <PackageCheck className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs font-extrabold text-[#0B1528]">
                      {t("advUnpackBoxTitle")}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {t("advUnpackBoxDesc")}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-[#0B1528]">
                    <Headphones className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs font-extrabold text-[#0B1528]">{t("advClientServiceTitle")}</p>
                    <p className="text-[11px] text-slate-500" dir="ltr">
                      {t("advClientServiceDesc", { phone: BARIDIMOB_OFFICIAL_ACCOUNT.whatsappDisplay })}
                    </p>
                  </div>
                </div>

                <a
                  href={buildOrderHelpWhatsAppUrl({
                    locale,
                    stage: "checkout_advance",
                    items: advanceItems.map((item) => ({
                      name: localizeProduct(item.product, locale).name,
                      quantity: item.quantity,
                    })),
                    totalLabel: formatLocalizedPriceDA(advanceTotalDA, locale),
                    wilaya: localizeWilaya(wilaya, locale),
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 rounded-xl border border-[#25D366]/45 bg-[#25D366]/[0.08] px-4 py-3 text-center text-xs font-extrabold text-[#0B1528] transition-colors hover:border-[#25D366] hover:bg-[#25D366]/15"
                >
                  <WhatsAppIcon className="h-4.5 w-4.5 shrink-0 text-[#25D366]" />
                  <span>{tCommon("orderHelpWhatsappCta")}</span>
                </a>
              </div>

              <p className="rounded-xl border border-slate-200/70 bg-slate-100/80 px-4 py-2.5 text-center text-[11px] text-slate-500">
                {t("certifiedPlatform")}
              </p>
            </aside>
          </form>
        )}
      </div>
    </div>
  );
}

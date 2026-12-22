"use client";

import React, { useMemo, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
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
import { Link, useRouter } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { useStore } from "@/context/StoreContext";
import {
  formatLocalizedEUR,
  formatLocalizedPriceDA,
  localizeProduct,
  localizeWilaya,
} from "@/lib/i18n/localize";
import {
  BARIDIMOB_OFFICIAL_ACCOUNT,
  DEFAULT_WILAYA,
  WILAYAS_ALGERIE,
} from "@/data/wilayas";
import { submitConfirmedOrder } from "@/data/orderConfirmation";
import {
  CheckoutAccountBanner,
  useCheckoutAccountPrefill,
} from "./CheckoutAccountSection";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { buildOrderHelpWhatsAppUrl } from "@/lib/whatsapp";
import {
  convertDAToEUR,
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

function getDeadlinePlus90DaysLabel(locale: AppLocale): string {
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
}

export function FaciliteCheckoutClient() {
  const router = useRouter();
  const locale = useLocale() as AppLocale;
  const t = useTranslations("Checkout");
  const tCommon = useTranslations("Common");
  const tConf = useTranslations("Confirmation");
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
  const [paymentCurrencyMode, setPaymentCurrencyMode] = useState<"local" | "international_eur">("local");
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const pendingOrderRef = useRef<string | null>(null);
  const [submittedOrder] = useState<SubmittedFaciliteOrder | null>(null);

  const isEuroMode = paymentCurrencyMode === "international_eur";
  const displayDA = (amountDA: number) => formatLocalizedPriceDA(amountDA, locale);
  const displayEUR = (amountDA: number) =>
    formatLocalizedEUR(convertDAToEUR(amountDA), locale);
  const displayPrice = (amountDA: number) =>
    isEuroMode ? displayEUR(amountDA) : displayDA(amountDA);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setFormError(null);

    if (installmentItems.length === 0) {
      setFormError(t("emptyCartError"));
      return;
    }

    if (!validatePhoneOrInternational(phone, isEuroMode)) {
      setFormError(
        isEuroMode ? t("invalidIntlPhoneError") : t("invalidPhoneError")
      );
      return;
    }

    const year = new Date().getFullYear();
    if (!pendingOrderRef.current) {
      const refSuffix = Date.now().toString().slice(-6);
      pendingOrderRef.current = `CMD-FAC-${year}-${refSuffix}`;
    }

    setIsSubmitting(true);
    const submitRes = await submitConfirmedOrder({
      formula: 3,
      reference: pendingOrderRef.current,
      createdAtISO: new Date().toISOString(),
      dueDateLabel: getDeadlinePlus90DaysLabel(locale),
      fullName: fullName.trim(),
      phone: phone.trim(),
      email: user?.email ?? undefined,
      saveToAccount,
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

    if (!submitRes.ok) {
      setFormError(submitRes.error || t("emptyCartError"));
      setIsSubmitting(false);
      return;
    }

    pendingOrderRef.current = null;
    void persistExtraAddressAfterOrder();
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
                {t("faciliteTitle")}
              </h1>
              <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                {t("faciliteBadge")}
              </span>
            </div>
          </div>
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
        ) : installmentItems.length === 0 ? (
          /* Panier Formule 3 vide */
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center shadow-2xs">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <ShoppingCart className="h-7 w-7" />
            </div>
            <h2 className="mt-4 text-xl font-extrabold text-[#0B1528]">
              {t("faciliteEmptyTitle")}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
              {t("faciliteEmptyBody")}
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
                        {t("customerInfoTitle")}
                      </h2>
                      <Truck className="h-4 w-4 text-emerald-600 shrink-0" />
                    </div>
                    <p className="text-xs text-slate-500">
                      {t("facDeliverySub")}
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
                      htmlFor="fac-fullname"
                      className="mb-1.5 block text-xs font-bold text-[#0B1528]"
                    >
                      {t("fullName")} <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <User className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="fac-fullname"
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
                      htmlFor="fac-phone"
                      className="mb-1.5 block text-xs font-bold text-[#0B1528]"
                    >
                      {isEuroMode ? t("algOrIntlPhone") : t("algPhone")}{" "}
                      <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Phone className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="fac-phone"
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

                  <div>
                    <label
                      htmlFor="fac-wilaya"
                      className="mb-1.5 block text-xs font-bold text-[#0B1528]"
                    >
                      {t("wilaya")} <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <MapPin className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <select
                        id="fac-wilaya"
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
                      htmlFor="fac-commune"
                      className="mb-1.5 block text-xs font-bold text-[#0B1528]"
                    >
                      {t("commune")} <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Building2 className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="fac-commune"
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
                      htmlFor="fac-address"
                      className="mb-1.5 block text-xs font-bold text-[#0B1528]"
                    >
                      {t("address")} <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <MapPin className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="fac-address"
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
                      htmlFor="fac-instructions"
                      className="mb-1.5 block text-xs font-bold text-[#0B1528]"
                    >
                      {t("instructions")}{" "}
                      <span className="font-medium text-slate-400">{t("optionalTag")}</span>
                    </label>
                    <textarea
                      id="fac-instructions"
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
                    {t("engagementBody")}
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
                        {t("facSection2Title")}
                      </h2>
                      <p className="text-xs text-slate-500">
                        {t("facSection2Sub")}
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
                        {t("facGoldenKicker")}
                      </span>
                      <p className="mt-0.5 text-base font-extrabold leading-snug sm:text-lg">
                        {t("facGoldenTitle")}
                      </p>
                    </div>
                  </div>

                  <span className="self-start rounded-xl bg-white px-4 py-2 text-xs font-extrabold text-[#0B1528] shadow-xs sm:self-auto shrink-0">
                    {t("facMax90Badge")}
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
                        {t("facCard1Title")}
                      </h3>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                        {t("facCard1Desc")}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-white">
                      <Calendar className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="text-xs font-extrabold text-[#0B1528]">
                        {t("facCard2Title")}
                      </h3>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                        {t("facCard2Desc")}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700">
                      <ArrowLeftRight className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="text-xs font-extrabold text-[#0B1528]">
                        {t("facCard3Title")}
                      </h3>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                        {t("facCard3Desc")}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700">
                      <Lock className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="text-xs font-extrabold text-[#0B1528]">
                        {t("facCard4Title")}
                      </h3>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                        {t("facCard4Desc")}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 sm:col-span-2">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-white">
                      <Truck className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="text-xs font-extrabold text-[#0B1528]">
                        {t("facCard5Title")}
                      </h3>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                        {t("facCard5Desc", { amount: displayDA(installmentTotalDA) })}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Sélecteur Algérie (DA) / Étranger (EUR €) */}
                <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 space-y-2">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#0B1528]">
                    {t("facChannelTitle")}
                  </p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => setPaymentCurrencyMode("local")}
                      className={`rounded-xl border px-3 py-2 text-start text-xs font-bold transition-colors cursor-pointer ${
                        !isEuroMode
                          ? "border-emerald-600 bg-white text-emerald-800 shadow-2xs"
                          : "border-slate-200 bg-white/60 text-slate-600"
                      }`}
                    >
                      {t("facChannelLocal")}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentCurrencyMode("international_eur")}
                      className={`rounded-xl border px-3 py-2 text-start text-xs font-bold transition-colors cursor-pointer ${
                        isEuroMode
                          ? "border-sky-600 bg-white text-sky-800 shadow-2xs"
                          : "border-slate-200 bg-white/60 text-slate-600"
                      }`}
                    >
                      {t("facChannelIntl", { amount: displayEUR(installmentTotalDA) })}
                    </button>
                  </div>
                </div>

                {/* Bandeau bas Zéro contrainte cachée */}
                <div className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-600">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <p>
                    <strong className="text-[#0B1528]">{t("facZeroHiddenStrong")}</strong>{" "}
                    {t("facZeroHiddenBody")}
                  </p>
                </div>
              </section>

              {/* BLOC 3 : Ce qui se passe après votre confirmation */}
              <section className="rounded-2xl border border-slate-200/90 bg-slate-100/80 p-6 space-y-4">
                <div className="flex items-center gap-2 text-sm font-extrabold text-[#0B1528]">
                  <FileCheck2 className="h-4 w-4 text-emerald-600" />
                  <h2>{t("facAfterTitle")}</h2>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div className="rounded-xl border border-slate-200/70 bg-white p-4">
                    <div className="flex items-center gap-2 text-xs font-extrabold text-[#0B1528]">
                      <Hash className="h-3.5 w-3.5 text-emerald-600" />
                      <span>{t("facAfter1Title")}</span>
                    </div>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500">
                      {t("facAfter1Desc")}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200/70 bg-white p-4">
                    <div className="flex items-center gap-2 text-xs font-extrabold text-[#0B1528]">
                      <Calendar className="h-3.5 w-3.5 text-emerald-600" />
                      <span>{t("facAfter2Title")}</span>
                    </div>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500">
                      {t("facAfter2Desc")}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200/70 bg-white p-4">
                    <div className="flex items-center gap-2 text-xs font-extrabold text-[#0B1528]">
                      <Lock className="h-3.5 w-3.5 text-emerald-600" />
                      <span>{t("facAfter3Title")}</span>
                    </div>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500">
                      {t("facAfter3Desc")}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200/70 bg-white p-4">
                    <div className="flex items-center gap-2 text-xs font-extrabold text-[#0B1528]">
                      <Wallet className="h-3.5 w-3.5 text-emerald-600" />
                      <span>{t("facAfter4Title")}</span>
                    </div>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500">
                      {t("facAfter4Desc", { amount: displayDA(installmentTotalDA) })}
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
                  disabled={isSubmitting}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B7A4B] px-4 py-3.5 text-center text-sm font-extrabold uppercase tracking-wide text-white shadow-sm transition-colors hover:bg-[#09643D] disabled:opacity-60 disabled:cursor-not-allowed sm:gap-2.5 sm:px-6 sm:py-4 sm:text-base cursor-pointer"
                >
                  <span>
                    {isSubmitting
                      ? locale === "ar"
                        ? "جاري تسجيل الطلب..."
                        : locale === "en"
                          ? "Submitting order..."
                          : "Enregistrement de la commande..."
                      : t("facConfirmBtn", { amount: displayPrice(installmentTotalDA) })}
                  </span>
                  <ArrowRight className="h-5 w-5 shrink-0 rtl:rotate-180" />
                </button>
              </div>
            </div>

            {/* Colonne Droite : Mon Panier + Engagements Showroom */}
            <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-6">
              <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
                  <h2 className="text-lg font-extrabold text-[#0B1528]">{t("facCartTitle")}</h2>
                  <span className="rounded-full bg-emerald-700 px-3 py-1 text-[11px] font-bold text-white">
                    {t("appliancesCount", { count: installmentCount })}
                  </span>
                </div>

                {/* Liste des produits Formule 3 */}
                <div className="divide-y divide-slate-100">
                  {installmentItems.map((item) => {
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
                          <span className="block truncate font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-700" dir="ltr">
                            {item.product.brand} • {t("refShort", { ref: item.product.id.toUpperCase() })}
                            {item.selectedColor ? ` • ${item.selectedColor}` : ""}
                          </span>
                          <Link
                            href={`/produits/${item.product.slug}`}
                            className="mt-0.5 line-clamp-2 text-xs font-extrabold text-[#0B1528] hover:text-emerald-700"
                          >
                            {lp.name}
                          </Link>
                          <p className="mt-0.5 text-[10px] text-slate-400">
                            {t("qtyShort", { qty: item.quantity })} •{" "}
                            {displayDA(item.product.priceDA * item.quantity)}
                          </p>
                          <p className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                            <span>{t("facReservedItemNote")}</span>
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Formule choisie */}
                <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200/80 bg-emerald-50/70 px-3.5 py-2.5 text-[11px]">
                  <span className="flex items-center gap-1.5 font-semibold text-slate-600">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    <span>{t("facChosenFormulaLabel")}</span>
                  </span>
                  <span className="font-extrabold text-[#0B1528] text-end">
                    {t("facChosenFormulaValue")}
                  </span>
                </div>

                {/* Lignes de prix */}
                <div className="space-y-2 border-t border-slate-100 pt-4 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">{t("facNormalPriceLabel")}</span>
                    <span className="font-bold text-[#0B1528]">
                      {displayDA(installmentTotalDA)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">{t("facFileFeeLabel")}</span>
                    <span className="font-bold text-emerald-700">{t("zeroFeeShort")}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">{t("facInterestLabel")}</span>
                    <span className="font-bold text-emerald-700">{t("facInterestZero")}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">{t("facContractDelayLabel")}</span>
                    <span className="font-bold text-[#0B1528]">{t("facContractDelayValue")}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">{t("facStorageFeeLabel")}</span>
                    <span className="font-bold text-emerald-700">{t("facStorageFree")}</span>
                  </div>
                </div>

                {/* PRIX TOTAL À PAYER */}
                <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <span className="block text-xs font-extrabold uppercase tracking-wider text-slate-600">
                        {t("facTotalPayLabel")}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {isEuroMode
                          ? t("advEquivalentDa", { amount: displayDA(installmentTotalDA) })
                          : t("facFromAbroad", { amount: displayEUR(installmentTotalDA) })}
                      </span>
                    </div>
                    <span className="text-2xl font-black tracking-tight text-emerald-700">
                      {displayPrice(installmentTotalDA)}
                    </span>
                  </div>

                  <div className="space-y-1.5 rounded-lg border border-slate-200/70 bg-white p-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">{t("facDueTodayLabel")}</span>
                      <span className="font-extrabold text-emerald-700">
                        {isEuroMode ? formatLocalizedEUR(0, locale) : displayDA(0)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">{t("facBalanceDueLabel")}</span>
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
                  {t("backToCart")}
                </Link>
              </div>

              {/* Bloc Engagements */}
              <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs space-y-3 text-xs text-slate-600">
                <div className="flex items-center gap-2.5">
                  <Package className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{t("facCommit1")}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{t("facCommit2")}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <MessageSquareText className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{t("facCommit3")}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Headphones className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>
                    {t("facCommit4")}{" "}
                    <strong className="text-[#0B1528]" dir="ltr">
                      {BARIDIMOB_OFFICIAL_ACCOUNT.whatsappDisplay}
                    </strong>
                  </span>
                </div>
                <a
                  href={buildOrderHelpWhatsAppUrl({
                    locale,
                    stage: "checkout_facilite",
                    items: installmentItems.map((item) => ({
                      name: localizeProduct(item.product, locale).name,
                      quantity: item.quantity,
                    })),
                    totalLabel: formatLocalizedPriceDA(installmentTotalDA, locale),
                    wilaya: localizeWilaya(wilaya, locale),
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 flex w-full items-center justify-center gap-2 rounded-xl border border-[#25D366]/45 bg-[#25D366]/[0.08] px-3.5 py-2.5 text-center text-xs font-bold text-[#0B1528] transition-colors hover:border-[#25D366] hover:bg-[#25D366]/15"
                >
                  <WhatsAppIcon className="h-4.5 w-4.5 shrink-0 text-[#25D366]" />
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

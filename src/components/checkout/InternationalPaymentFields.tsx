"use client";

import React from "react";
import { useLocale, useTranslations } from "next-intl";
import { CreditCard, Globe2, Hash, Lock, Mail, Phone, User } from "lucide-react";
import type { AppLocale } from "@/i18n/routing";
import type {
  EdahabiaPayerInfo,
  PaypalPayerInfo,
  VisaPayerInfo,
} from "@/data/orderConfirmation";
import {
  DEFAULT_EUR_TO_DA_RATE,
  convertDAToEUR,
} from "@/data/currency";
import { formatLocalizedEUR, formatLocalizedPriceDA } from "@/lib/i18n/localize";

export function validateEdahabiaPayerInfo(
  info: EdahabiaPayerInfo,
  locale: AppLocale = "fr"
): string | null {
  const digits = info.cardNumber.replace(/\s+/g, "");
  if (!/^\d{16}$/.test(digits)) {
    return locale === "en"
      ? "Please enter a valid 16-digit Edahabia card number."
      : locale === "ar"
        ? "يرجى إدخال رقم بطاقة ذهبية صالح (16 رقماً)."
        : "Veuillez saisir un numéro de carte Edahabia valide (16 chiffres).";
  }
  if (info.holderName.trim().length < 2) {
    return locale === "en"
      ? "Please enter the cardholder's name on the Edahabia card."
      : locale === "ar"
        ? "يرجى إدخال الاسم المكتوب على البطاقة الذهبية."
        : "Veuillez saisir le nom du titulaire de la carte Edahabia.";
  }
  const cleanedPhone = info.phone.replace(/[\s.-]/g, "");
  if (!/^(0[567]\d{8}|02\d{7}|\+213[567]\d{8})$/.test(cleanedPhone)) {
    return locale === "en"
      ? "Please enter the Algerian phone number linked to the Edahabia card."
      : locale === "ar"
        ? "يرجى إدخال رقم الهاتف الجزائري المرتبط بالبطاقة الذهبية."
        : "Veuillez saisir le numéro de téléphone algérien associé à la carte Edahabia.";
  }
  return null;
}

export function validateVisaPayerInfo(
  info: VisaPayerInfo,
  locale: AppLocale = "fr"
): string | null {
  const digits = info.cardNumber.replace(/\s+/g, "");
  if (!/^\d{13,19}$/.test(digits)) {
    return locale === "en"
      ? "Please enter a valid Visa / Mastercard number."
      : locale === "ar"
        ? "يرجى إدخال رقم بطاقة Visa / Mastercard صالح."
        : "Veuillez saisir un numéro de carte Visa / Mastercard valide.";
  }
  if (info.holderName.trim().length < 2) {
    return locale === "en"
      ? "Please enter the cardholder's name."
      : locale === "ar"
        ? "يرجى إدخال اسم صاحب بطاقة Visa."
        : "Veuillez saisir le nom figurant sur la carte Visa.";
  }
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(info.expiry.trim())) {
    return locale === "en"
      ? "Please enter a valid expiration date (MM/YY)."
      : locale === "ar"
        ? "يرجى إدخال تاريخ انتهاء صالح بصيغة MM/YY."
        : "Veuillez saisir une date d'expiration valide au format MM/AA.";
  }
  if (!/^\d{3,4}$/.test(info.cvv.trim())) {
    return locale === "en"
      ? "Please enter a valid 3- or 4-digit CVV security code."
      : locale === "ar"
        ? "يرجى إدخال رمز أمان CVV صالح (3 أو 4 أرقام)."
        : "Veuillez saisir un code de sécurité CVV valide (3 ou 4 chiffres).";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(info.email.trim())) {
    return locale === "en"
      ? "Please enter a valid email address for your Euro receipt."
      : locale === "ar"
        ? "يرجى إدخال بريد إلكتروني صالح لاستلام وصل الأورو."
        : "Veuillez saisir une adresse email valide pour recevoir votre reçu en Euros.";
  }
  return null;
}

export function validatePaypalPayerInfo(
  info: PaypalPayerInfo,
  locale: AppLocale = "fr"
): string | null {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(info.paypalEmail.trim())) {
    return locale === "en"
      ? "Please enter your PayPal account email address."
      : locale === "ar"
        ? "يرجى إدخال البريد الإلكتروني لحساب PayPal الخاص بك."
        : "Veuillez saisir l'adresse email de votre compte PayPal.";
  }
  if (info.holderName.trim().length < 2) {
    return locale === "en"
      ? "Please enter the PayPal account holder's name."
      : locale === "ar"
        ? "يرجى إدخال اسم صاحب حساب PayPal."
        : "Veuillez saisir le nom du titulaire du compte PayPal.";
  }
  return null;
}

export function EdahabiaFields({
  value,
  onChange,
  required = false,
  fallbackName = "",
  fallbackPhone = "",
  idPrefix,
  onActivate,
}: {
  value: EdahabiaPayerInfo;
  onChange: (next: EdahabiaPayerInfo) => void;
  required?: boolean;
  fallbackName?: string;
  fallbackPhone?: string;
  idPrefix: string;
  onActivate?: () => void;
}) {
  const t = useTranslations("Checkout");
  const canFill =
    (fallbackName.trim().length > 0 && !value.holderName.trim()) ||
    (fallbackPhone.trim().length > 0 && !value.phone.trim());

  const updateField = (field: keyof EdahabiaPayerInfo, val: string) => {
    onActivate?.();
    onChange({ ...value, [field]: val });
  };

  return (
    <div className="rounded-xl border border-amber-200/80 bg-white p-4 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-extrabold text-[#0B1528]">
            {t("edhBoxTitle")}
          </p>
          <p className="text-[11px] text-slate-500">
            {t("edhBoxSub")}
          </p>
        </div>
        {canFill && (
          <button
            type="button"
            onClick={() => {
              onActivate?.();
              onChange({
                ...value,
                holderName: value.holderName.trim() || fallbackName.trim(),
                phone: value.phone.trim() || fallbackPhone.trim(),
              });
            }}
            className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-800 hover:bg-amber-100 cursor-pointer"
          >
            {t("reuseNamePhone")}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`${idPrefix}-card`}
            className="mb-1 block text-[11px] font-bold text-[#0B1528]"
          >
            {t("edhCardNum")} <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <CreditCard className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              id={`${idPrefix}-card`}
              type="text"
              inputMode="numeric"
              dir="ltr"
              required={required}
              value={value.cardNumber}
              onFocus={() => onActivate?.()}
              onChange={(e) => updateField("cardNumber", e.target.value)}
              placeholder="6280 0000 0000 1234"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 ps-9 pe-3 font-mono text-xs font-semibold text-[#0B1528] focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-holder`}
            className="mb-1 block text-[11px] font-bold text-[#0B1528]"
          >
            {t("edhHolder")} <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <User className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              id={`${idPrefix}-holder`}
              type="text"
              required={required}
              value={value.holderName}
              onFocus={() => onActivate?.()}
              onChange={(e) => updateField("holderName", e.target.value)}
              placeholder="KARIM BENALI"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 ps-9 pe-3 text-xs font-medium text-[#0B1528] focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-phone`}
            className="mb-1 block text-[11px] font-bold text-[#0B1528]"
          >
            {t("edhPhone")} <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <Phone className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              id={`${idPrefix}-phone`}
              type="tel"
              dir="ltr"
              required={required}
              value={value.phone}
              onFocus={() => onActivate?.()}
              onChange={(e) => updateField("phone", e.target.value)}
              placeholder="0550 12 34 56"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 ps-9 pe-3 text-xs font-medium text-[#0B1528] focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-ref`}
            className="mb-1 block text-[11px] font-bold text-[#0B1528]"
          >
            {t("edhRef")}{" "}
            <span className="font-normal text-slate-400">{t("optionalTag")}</span>
          </label>
          <div className="relative">
            <Hash className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              id={`${idPrefix}-ref`}
              type="text"
              dir="ltr"
              value={value.transactionRef}
              onFocus={() => onActivate?.()}
              onChange={(e) => updateField("transactionRef", e.target.value)}
              placeholder="EDH-2026-4910"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 ps-9 pe-3 text-xs font-medium text-[#0B1528] focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export function EuroConversionBanner({ amountDA }: { amountDA: number }) {
  const t = useTranslations("Checkout");
  const locale = useLocale() as AppLocale;
  const amountEUR = convertDAToEUR(amountDA);

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-200 bg-sky-50/80 px-3.5 py-2.5 text-xs">
      <div className="flex items-center gap-2 text-sky-900">
        <Globe2 className="h-4 w-4 shrink-0 text-sky-600" />
        <span>
          {t("eurBannerText", { rate: DEFAULT_EUR_TO_DA_RATE })}
        </span>
      </div>
      <div className="text-end" dir="ltr">
        <span className="text-sm font-black text-[#0B1528]">
          {formatLocalizedEUR(amountEUR, locale)}
        </span>
        <span className="ms-1.5 text-[11px] text-slate-500">
          ({formatLocalizedPriceDA(amountDA, locale)})
        </span>
      </div>
    </div>
  );
}

export function VisaFields({
  value,
  onChange,
  amountDA,
  required = false,
  fallbackName = "",
  idPrefix,
  onActivate,
}: {
  value: VisaPayerInfo;
  onChange: (next: VisaPayerInfo) => void;
  amountDA: number;
  required?: boolean;
  fallbackName?: string;
  idPrefix: string;
  onActivate?: () => void;
}) {
  const t = useTranslations("Checkout");
  const updateField = (field: keyof VisaPayerInfo, val: string) => {
    onActivate?.();
    onChange({ ...value, [field]: val });
  };

  return (
    <div className="rounded-xl border border-sky-200/90 bg-white p-4 space-y-3.5">
      <EuroConversionBanner amountDA={amountDA} />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-extrabold text-[#0B1528]">
          {t("visaBoxTitle")}
        </p>
        {fallbackName.trim() && !value.holderName.trim() && (
          <button
            type="button"
            onClick={() => {
              onActivate?.();
              onChange({ ...value, holderName: fallbackName.trim() });
            }}
            className="rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1 text-[11px] font-bold text-sky-700 hover:bg-sky-100 cursor-pointer"
          >
            {t("reuseName")}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label
            htmlFor={`${idPrefix}-card`}
            className="mb-1 block text-[11px] font-bold text-[#0B1528]"
          >
            {t("visaCardNum")} <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <CreditCard className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              id={`${idPrefix}-card`}
              type="text"
              inputMode="numeric"
              dir="ltr"
              required={required}
              value={value.cardNumber}
              onFocus={() => onActivate?.()}
              onChange={(e) => updateField("cardNumber", e.target.value)}
              placeholder="4532 0000 0000 8812"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 ps-9 pe-3 font-mono text-xs font-semibold text-[#0B1528] focus:border-sky-600 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-holder`}
            className="mb-1 block text-[11px] font-bold text-[#0B1528]"
          >
            {t("visaHolder")} <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <User className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              id={`${idPrefix}-holder`}
              type="text"
              required={required}
              value={value.holderName}
              onFocus={() => onActivate?.()}
              onChange={(e) => updateField("holderName", e.target.value)}
              placeholder="KARIM BENALI"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 ps-9 pe-3 text-xs font-medium text-[#0B1528] focus:border-sky-600 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-email`}
            className="mb-1 block text-[11px] font-bold text-[#0B1528]"
          >
            {t("visaEmail")} <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              id={`${idPrefix}-email`}
              type="email"
              dir="ltr"
              required={required}
              value={value.email}
              onFocus={() => onActivate?.()}
              onChange={(e) => updateField("email", e.target.value)}
              placeholder="client@exemple.com"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 ps-9 pe-3 text-xs font-medium text-[#0B1528] focus:border-sky-600 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-exp`}
            className="mb-1 block text-[11px] font-bold text-[#0B1528]"
          >
            {t("visaExpiry")} <span className="text-rose-500">*</span>
          </label>
          <input
            id={`${idPrefix}-exp`}
            type="text"
            dir="ltr"
            required={required}
            value={value.expiry}
            onFocus={() => onActivate?.()}
            onChange={(e) => updateField("expiry", e.target.value)}
            placeholder="09/28"
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 font-mono text-xs font-semibold text-[#0B1528] focus:border-sky-600 focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-cvv`}
            className="mb-1 block text-[11px] font-bold text-[#0B1528]"
          >
            {t("visaCvv")} <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              id={`${idPrefix}-cvv`}
              type="password"
              inputMode="numeric"
              dir="ltr"
              maxLength={4}
              required={required}
              value={value.cvv}
              onFocus={() => onActivate?.()}
              onChange={(e) => updateField("cvv", e.target.value)}
              placeholder="•••"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 ps-9 pe-3 font-mono text-xs font-semibold text-[#0B1528] focus:border-sky-600 focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export function PaypalFields({
  value,
  onChange,
  amountDA,
  required = false,
  fallbackName = "",
  idPrefix,
  onActivate,
}: {
  value: PaypalPayerInfo;
  onChange: (next: PaypalPayerInfo) => void;
  amountDA: number;
  required?: boolean;
  fallbackName?: string;
  idPrefix: string;
  onActivate?: () => void;
}) {
  const t = useTranslations("Checkout");
  const updateField = (field: keyof PaypalPayerInfo, val: string) => {
    onActivate?.();
    onChange({ ...value, [field]: val });
  };

  return (
    <div className="rounded-xl border border-indigo-200/90 bg-white p-4 space-y-3.5">
      <EuroConversionBanner amountDA={amountDA} />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-extrabold text-[#0B1528]">
          {t("ppBoxTitle")}
        </p>
        {fallbackName.trim() && !value.holderName.trim() && (
          <button
            type="button"
            onClick={() => {
              onActivate?.();
              onChange({ ...value, holderName: fallbackName.trim() });
            }}
            className="rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[11px] font-bold text-indigo-700 hover:bg-indigo-100 cursor-pointer"
          >
            {t("reuseName")}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`${idPrefix}-email`}
            className="mb-1 block text-[11px] font-bold text-[#0B1528]"
          >
            {t("ppEmail")} <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              id={`${idPrefix}-email`}
              type="email"
              dir="ltr"
              required={required}
              value={value.paypalEmail}
              onFocus={() => onActivate?.()}
              onChange={(e) => updateField("paypalEmail", e.target.value)}
              placeholder="client.paypal@exemple.com"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 ps-9 pe-3 text-xs font-medium text-[#0B1528] focus:border-indigo-600 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-holder`}
            className="mb-1 block text-[11px] font-bold text-[#0B1528]"
          >
            {t("ppHolder")} <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <User className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              id={`${idPrefix}-holder`}
              type="text"
              required={required}
              value={value.holderName}
              onFocus={() => onActivate?.()}
              onChange={(e) => updateField("holderName", e.target.value)}
              placeholder="Karim Benali"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 ps-9 pe-3 text-xs font-medium text-[#0B1528] focus:border-indigo-600 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor={`${idPrefix}-ref`}
            className="mb-1 block text-[11px] font-bold text-[#0B1528]"
          >
            {t("ppRef")}{" "}
            <span className="font-normal text-slate-400">{t("optionalTag")}</span>
          </label>
          <div className="relative">
            <Hash className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              id={`${idPrefix}-ref`}
              type="text"
              dir="ltr"
              value={value.transactionRef}
              onFocus={() => onActivate?.()}
              onChange={(e) => updateField("transactionRef", e.target.value)}
              placeholder="PP-8XK92410DZ"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 ps-9 pe-3 text-xs font-medium text-[#0B1528] focus:border-indigo-600 focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

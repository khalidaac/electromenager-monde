"use client";

import React from "react";
import { CreditCard, Hash, Phone, User } from "lucide-react";

export interface BaridiMobPayerInfo {
  senderRip: string;
  senderAccountName: string;
  senderPhone: string;
  transactionRef: string;
}

export function validateBaridiMobPayerInfo(info: BaridiMobPayerInfo): string | null {
  const digitsRip = info.senderRip.replace(/\s+/g, "");
  if (!/^\d{10,22}$/.test(digitsRip)) {
    return "Veuillez saisir votre numéro RIP BaridiMob (20 chiffres) ou numéro CCP valide.";
  }

  if (info.senderAccountName.trim().length < 2) {
    return "Veuillez saisir le nom du titulaire du compte BaridiMob.";
  }

  const cleanedPhone = info.senderPhone.replace(/[\s.-]/g, "");
  if (!/^(0[567]\d{8}|02\d{7}|\+213[567]\d{8})$/.test(cleanedPhone)) {
    return "Veuillez saisir le numéro de téléphone algérien lié à votre compte BaridiMob.";
  }

  return null;
}

interface BaridiMobSenderFieldsProps {
  value: BaridiMobPayerInfo;
  onChange: (next: BaridiMobPayerInfo) => void;
  required?: boolean;
  fallbackName?: string;
  fallbackPhone?: string;
  idPrefix: string;
  onActivate?: () => void;
}

export function BaridiMobSenderFields({
  value,
  onChange,
  required = false,
  fallbackName = "",
  fallbackPhone = "",
  idPrefix,
  onActivate,
}: BaridiMobSenderFieldsProps) {
  const canFillFromCustomer =
    (fallbackName.trim().length > 0 && !value.senderAccountName.trim()) ||
    (fallbackPhone.trim().length > 0 && !value.senderPhone.trim());

  const handleFieldChange = (field: keyof BaridiMobPayerInfo, nextVal: string) => {
    onActivate?.();
    onChange({ ...value, [field]: nextVal });
  };

  const handleAutofill = () => {
    onActivate?.();
    onChange({
      ...value,
      senderAccountName: value.senderAccountName.trim() || fallbackName.trim(),
      senderPhone: value.senderPhone.trim() || fallbackPhone.trim(),
    });
  };

  return (
    <div className="rounded-xl border border-emerald-200/80 bg-white p-4 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-extrabold text-[#0B1528]">
            Vos informations BaridiMob pour effectuer le paiement
          </p>
          <p className="text-[11px] text-slate-500">
            Renseignez le compte émetteur utilisé pour votre virement BaridiMob / CCP
          </p>
        </div>

        {canFillFromCustomer && (
          <button
            type="button"
            onClick={handleAutofill}
            className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100 cursor-pointer"
          >
            Reprendre nom &amp; tél
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`${idPrefix}-rip`}
            className="mb-1 block text-[11px] font-bold text-[#0B1528]"
          >
            Votre RIP BaridiMob / N° CCP <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <CreditCard className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              id={`${idPrefix}-rip`}
              type="text"
              inputMode="numeric"
              required={required}
              value={value.senderRip}
              onFocus={() => onActivate?.()}
              onChange={(e) => handleFieldChange("senderRip", e.target.value)}
              placeholder="00799999000012345645"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-9 pr-3 font-mono text-xs font-semibold text-[#0B1528] placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-holder`}
            className="mb-1 block text-[11px] font-bold text-[#0B1528]"
          >
            Titulaire du compte BaridiMob <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <User className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              id={`${idPrefix}-holder`}
              type="text"
              required={required}
              value={value.senderAccountName}
              onFocus={() => onActivate?.()}
              onChange={(e) => handleFieldChange("senderAccountName", e.target.value)}
              placeholder="KARIM BENALI"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-9 pr-3 text-xs font-medium text-[#0B1528] placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-phone`}
            className="mb-1 block text-[11px] font-bold text-[#0B1528]"
          >
            N° de téléphone lié à BaridiMob <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <Phone className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              id={`${idPrefix}-phone`}
              type="tel"
              required={required}
              value={value.senderPhone}
              onFocus={() => onActivate?.()}
              onChange={(e) => handleFieldChange("senderPhone", e.target.value)}
              placeholder="0550 12 34 56"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-9 pr-3 text-xs font-medium text-[#0B1528] placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-ref`}
            className="mb-1 block text-[11px] font-bold text-[#0B1528]"
          >
            Référence / N° de transaction{" "}
            <span className="font-normal text-slate-400">(Facultatif)</span>
          </label>
          <div className="relative">
            <Hash className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              id={`${idPrefix}-ref`}
              type="text"
              value={value.transactionRef}
              onFocus={() => onActivate?.()}
              onChange={(e) => handleFieldChange("transactionRef", e.target.value)}
              placeholder="Ex : BM-2026-845912"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-9 pr-3 text-xs font-medium text-[#0B1528] placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

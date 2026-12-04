"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  CheckCircle2,
  MapPin,
  ShieldCheck,
  UserCheck,
  UserPlus,
} from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { useCustomerAuth } from "@/context/CustomerAuthContext";
import { DEFAULT_WILAYA } from "@/data/wilayas";
import { localizeWilaya } from "@/lib/i18n/localize";
import type { AppLocale } from "@/i18n/routing";

interface PrefillBindings {
  fullName: string;
  phone: string;
  wilaya: string;
  commune: string;
  address: string;
  instructions: string;
  setFullName: (v: string) => void;
  setPhone: (v: string) => void;
  setWilaya: (v: string) => void;
  setCommune: (v: string) => void;
  setAddress: (v: string) => void;
  setInstructions: (v: string) => void;
}

export function useCheckoutAccountPrefill(bindings: PrefillBindings) {
  const {
    user,
    profile,
    addresses,
    addAddress,
    refreshAccount,
    loading: authLoading,
  } = useCustomerAuth();

  const [selectedAddressId, setSelectedAddressId] = useState<string>("auto");
  const [saveToAccount, setSaveToAccount] = useState<boolean>(true);
  const didAutoPrefillRef = useRef<string | null>(null);

  const applyProfileFields = useCallback(() => {
    if (!profile) return;
    if (profile.fullName) bindings.setFullName(profile.fullName);
    if (profile.phone) bindings.setPhone(profile.phone);
    if (profile.wilaya) bindings.setWilaya(profile.wilaya);
    bindings.setCommune(profile.commune || "");
    bindings.setAddress(profile.address || "");
    bindings.setInstructions(profile.instructions || "");
  }, [profile, bindings]);

  // Préremplissage automatique une fois la session et le profil chargés
  useEffect(() => {
    if (!user || !profile) {
      didAutoPrefillRef.current = null;
      return;
    }
    const syncKey = `${user.id}:${profile.updatedAtISO ?? ""}:${profile.fullName}:${profile.phone}:${profile.wilaya}:${profile.commune}:${profile.address}:${addresses.length}`;
    if (didAutoPrefillRef.current === syncKey) return;

    const hasUserTypedAnything =
      bindings.fullName.trim().length > 0 ||
      bindings.phone.trim().length > 0 ||
      bindings.address.trim().length > 0;

    if (hasUserTypedAnything && selectedAddressId === "custom") {
      return;
    }

    didAutoPrefillRef.current = syncKey;

    const defaultAddr = addresses.find((a) => a.isDefault) ?? addresses[0];
    if (defaultAddr && selectedAddressId !== "custom") {
      setSelectedAddressId(defaultAddr.id);
      bindings.setFullName(defaultAddr.fullName || profile.fullName || "");
      bindings.setPhone(defaultAddr.phone || profile.phone || "");
      bindings.setWilaya(defaultAddr.wilaya || profile.wilaya || DEFAULT_WILAYA);
      bindings.setCommune(defaultAddr.commune || "");
      bindings.setAddress(defaultAddr.address || "");
      bindings.setInstructions(defaultAddr.instructions || "");
    } else if (!hasUserTypedAnything) {
      setSelectedAddressId("profile");
      applyProfileFields();
    }
  }, [user, profile, addresses, bindings, selectedAddressId, applyProfileFields]);

  const handleSelectAddress = useCallback(
    (nextId: string) => {
      setSelectedAddressId(nextId);
      if (nextId === "profile") {
        applyProfileFields();
        return;
      }
      if (nextId === "custom") {
        // Conserve nom/téléphone, vide uniquement l'adresse pour faciliter la saisie
        bindings.setCommune("");
        bindings.setAddress("");
        bindings.setInstructions("");
        return;
      }
      const found = addresses.find((a) => a.id === nextId);
      if (found) {
        bindings.setFullName(found.fullName || profile?.fullName || "");
        bindings.setPhone(found.phone || profile?.phone || "");
        bindings.setWilaya(found.wilaya || DEFAULT_WILAYA);
        bindings.setCommune(found.commune || "");
        bindings.setAddress(found.address || "");
        bindings.setInstructions(found.instructions || "");
      }
    },
    [addresses, applyProfileFields, bindings, profile?.fullName, profile?.phone]
  );

  const persistExtraAddressAfterOrder = useCallback(async () => {
    if (!user) return;
    if (saveToAccount && selectedAddressId === "custom" && bindings.address.trim()) {
      await addAddress({
        label: `Livraison (${bindings.wilaya.split(" - ")[1] || bindings.wilaya})`,
        fullName: bindings.fullName.trim(),
        phone: bindings.phone.trim(),
        wilaya: bindings.wilaya,
        commune: bindings.commune.trim(),
        address: bindings.address.trim(),
        instructions: bindings.instructions.trim(),
        isDefault: addresses.length === 0,
      }).catch(() => {});
    }
    if (saveToAccount) {
      setTimeout(() => {
        void refreshAccount();
      }, 450);
    }
  }, [
    user,
    saveToAccount,
    selectedAddressId,
    bindings.address,
    bindings.commune,
    bindings.fullName,
    bindings.instructions,
    bindings.phone,
    bindings.wilaya,
    addAddress,
    addresses.length,
    refreshAccount,
  ]);

  return {
    user,
    profile,
    addresses,
    authLoading,
    selectedAddressId,
    handleSelectAddress,
    saveToAccount,
    setSaveToAccount,
    persistExtraAddressAfterOrder,
  };
}

interface CheckoutAccountBannerProps {
  selectedAddressId: string;
  onSelectAddress: (id: string) => void;
  saveToAccount: boolean;
  onToggleSaveToAccount: (next: boolean) => void;
}

export function CheckoutAccountBanner({
  selectedAddressId,
  onSelectAddress,
  saveToAccount,
  onToggleSaveToAccount,
}: CheckoutAccountBannerProps) {
  const t = useTranslations("Checkout");
  const locale = useLocale() as AppLocale;
  const pathname = usePathname() || "/commander/cash";
  const { user, profile, addresses, loading } = useCustomerAuth();

  if (loading) return null;

  if (!user) {
    const loginHref = `/mon-compte/connexion?redirect=${encodeURIComponent(pathname)}`;
    const registerHref = `/mon-compte/inscription?redirect=${encodeURIComponent(pathname)}`;

    return (
      <div className="mb-5 grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2">
        <div className="flex items-start gap-2.5 rounded-xl border border-emerald-300 bg-white p-3 shadow-2xs">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          <div>
            <p className="text-xs font-extrabold text-[#0B1528]">
              {t("accountChoiceGuestTitle")}
            </p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
              {t("accountChoiceGuestDesc")}
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-2.5 rounded-xl border border-slate-200 bg-white p-3">
          <div className="flex items-start gap-2.5">
            <UserPlus className="mt-0.5 h-4 w-4 shrink-0 text-[#0B1528]" />
            <div>
              <p className="text-xs font-extrabold text-[#0B1528]">
                {t("accountChoiceMemberTitle")}
              </p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
                {t("accountChoiceMemberDesc")}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href={loginHref as "/mon-compte/connexion"}
              className="inline-flex items-center rounded-lg bg-[#0B1528] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-slate-800"
            >
              {t("accountQuickLogin")}
            </Link>
            <Link
              href={registerHref as "/mon-compte/inscription"}
              className="inline-flex items-center rounded-lg border border-emerald-600 bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100"
            >
              {t("accountQuickRegister")}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const displayName = profile?.fullName || user.email || "Client";

  return (
    <div className="mb-5 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600 text-white">
            <UserCheck className="h-4 w-4" />
          </span>
          <div>
            <p className="text-xs font-extrabold text-emerald-950">
              {t("accountLoggedInAs", { name: displayName })}
            </p>
            <p className="text-[11px] text-emerald-800">
              {t("accountAutofilledBanner")}
            </p>
          </div>
        </div>
        <Link
          href="/mon-compte"
          className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-white px-2.5 py-1 text-[11px] font-bold text-emerald-800 hover:bg-emerald-50 shrink-0"
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>{t("manageAccountLink")}</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-2.5 border-t border-emerald-200/80 pt-3 sm:grid-cols-2 sm:items-center">
        <div>
          <label className="mb-1 flex items-center gap-1.5 text-[11px] font-bold text-emerald-950">
            <MapPin className="h-3.5 w-3.5 text-emerald-700" />
            <span>{t("savedAddressesSelectLabel")}</span>
          </label>
          <select
            value={selectedAddressId === "auto" ? "profile" : selectedAddressId}
            onChange={(e) => onSelectAddress(e.target.value)}
            className="w-full rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs font-semibold text-[#0B1528] focus:border-emerald-600 focus:outline-none"
          >
            <option value="profile">
              {t("defaultProfileOption")} — {localizeWilaya(profile?.wilaya || DEFAULT_WILAYA, locale)}
            </option>
            {addresses.map((addr) => (
              <option key={addr.id} value={addr.id}>
                {addr.label} — {localizeWilaya(addr.wilaya, locale)} ({addr.address.slice(0, 28)})
              </option>
            ))}
            <option value="custom">{t("customAddressOption")}</option>
          </select>
        </div>

        <label className="inline-flex items-start gap-2 rounded-xl border border-emerald-200/70 bg-white/80 p-2.5 text-[11px] font-semibold text-emerald-950 cursor-pointer">
          <input
            type="checkbox"
            checked={saveToAccount}
            onChange={(e) => onToggleSaveToAccount(e.target.checked)}
            className="mt-0.5"
          />
          <span>{t("saveNewAddressCheckbox")}</span>
        </label>
      </div>
    </div>
  );
}

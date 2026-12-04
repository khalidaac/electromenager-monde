"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Headphones,
  LogOut,
  Mail,
  MapPin,
  Package,
  Pencil,
  Phone,
  Plus,
  RefreshCw,
  Save,
  ShieldCheck,
  Star,
  Trash2,
  Truck,
  User,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { useCustomerAuth } from "@/context/CustomerAuthContext";
import {
  DEFAULT_WILAYA,
  WILAYAS_ALGERIE,
  BARIDIMOB_OFFICIAL_ACCOUNT,
  STORE_SOCIAL_LINKS,
} from "@/data/wilayas";
import type { TrackedOrderView } from "@/data/orderTracking";
import { OrderTrackerTimeline } from "@/components/orders/OrderTrackerTimeline";
import { WarrantyBadge } from "@/components/ui/WarrantyBadge";
import {
  formatLocalizedDate,
  formatLocalizedPriceDA,
  localizeProduct,
  localizeWilaya,
} from "@/lib/i18n/localize";
import { isValidCustomerPhoneInput } from "@/lib/validation/phone";

type AccountTab = "profile" | "addresses" | "orders" | "contact" | "security";

export function CustomerAccountClient() {
  const t = useTranslations("Account");
  const tAdminStatus = useTranslations("Admin.statuses");
  const locale = useLocale() as AppLocale;

  const {
    loading,
    user,
    profile,
    addresses,
    signOut,
    updateProfile,
    addAddress,
    updateAddress,
    deleteAddress,
    updatePassword,
    fetchMyOrders,
  } = useCustomerAuth();

  const [activeTab, setActiveTab] = useState<AccountTab>("profile");

  // Formulaire profil
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [wilaya, setWilaya] = useState(DEFAULT_WILAYA);
  const [commune, setCommune] = useState("");
  const [address, setAddress] = useState("");
  const [instructions, setInstructions] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Formulaire ajout / modification adresse
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [addrLabel, setAddrLabel] = useState("");
  const [addrFullName, setAddrFullName] = useState("");
  const [addrPhone, setAddrPhone] = useState("");
  const [addrWilaya, setAddrWilaya] = useState(DEFAULT_WILAYA);
  const [addrCommune, setAddrCommune] = useState("");
  const [addrStreet, setAddrStreet] = useState("");
  const [addrInstructions, setAddrInstructions] = useState("");
  const [addrIsDefault, setAddrIsDefault] = useState(false);
  const [savingAddr, setSavingAddr] = useState(false);
  const [addrError, setAddrError] = useState<string | null>(null);

  // Commandes du client
  const [orders, setOrders] = useState<TrackedOrderView[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [expandedOrderRef, setExpandedOrderRef] = useState<string | null>(null);

  // Mot de passe
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMsg, setPasswordMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setFullName(profile.fullName || "");
    setPhone(profile.phone || "");
    setWilaya(profile.wilaya || DEFAULT_WILAYA);
    setCommune(profile.commune || "");
    setAddress(profile.address || "");
    setInstructions(profile.instructions || "");
    setAddrFullName((prev) => prev || profile.fullName || "");
    setAddrPhone((prev) => prev || profile.phone || "");
    setAddrWilaya(profile.wilaya || DEFAULT_WILAYA);
  }, [profile]);

  const loadOrders = useCallback(async () => {
    if (!user) return;
    setOrdersLoading(true);
    try {
      const res = await fetchMyOrders();
      if (res.ok) {
        setOrders(res.orders);
        if (res.orders.length > 0) {
          setExpandedOrderRef((prev) => prev ?? res.orders[0].reference);
        }
      }
    } finally {
      setOrdersLoading(false);
    }
  }, [user, fetchMyOrders]);

  useEffect(() => {
    if (user) {
      loadOrders();
    }
  }, [user, loadOrders]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg(null);
    if (fullName.trim().length < 2) {
      setProfileMsg({ type: "err", text: t("fullNameLabel") });
      return;
    }
    if (phone.trim() && !isValidCustomerPhoneInput(phone)) {
      setProfileMsg({ type: "err", text: "Numéro de téléphone invalide." });
      return;
    }

    setSavingProfile(true);
    try {
      const res = await updateProfile({
        fullName: fullName.trim(),
        phone: phone.trim(),
        wilaya,
        commune: commune.trim(),
        address: address.trim(),
        instructions: instructions.trim(),
      });
      if (!res.ok) {
        setProfileMsg({ type: "err", text: res.error || "Erreur lors de l'enregistrement." });
        return;
      }
      setProfileMsg({ type: "ok", text: t("profileSaved") });
    } finally {
      setSavingProfile(false);
    }
  };

  const resetAddressForm = () => {
    setEditingAddressId(null);
    setAddrLabel("");
    setAddrFullName(profile?.fullName || "");
    setAddrPhone(profile?.phone || "");
    setAddrWilaya(profile?.wilaya || DEFAULT_WILAYA);
    setAddrCommune("");
    setAddrStreet("");
    setAddrInstructions("");
    setAddrIsDefault(false);
    setAddrError(null);
  };

  const handleEditAddressClick = (addr: (typeof addresses)[number]) => {
    setEditingAddressId(addr.id);
    setAddrLabel(addr.label);
    setAddrFullName(addr.fullName);
    setAddrPhone(addr.phone);
    setAddrWilaya(addr.wilaya);
    setAddrCommune(addr.commune);
    setAddrStreet(addr.address);
    setAddrInstructions(addr.instructions);
    setAddrIsDefault(addr.isDefault);
    setAddrError(null);
    setShowAddAddress(true);
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddrError(null);
    if (!isValidCustomerPhoneInput(addrPhone)) {
      setAddrError("Numéro de téléphone invalide.");
      return;
    }
    setSavingAddr(true);
    try {
      const payload = {
        label: addrLabel.trim() || "Adresse",
        fullName: addrFullName.trim(),
        phone: addrPhone.trim(),
        wilaya: addrWilaya,
        commune: addrCommune.trim(),
        address: addrStreet.trim(),
        instructions: addrInstructions.trim(),
        isDefault: addrIsDefault,
      };
      const res = editingAddressId
        ? await updateAddress(editingAddressId, payload)
        : await addAddress(payload);
      if (!res.ok) {
        setAddrError(res.error || "Impossible d'enregistrer l'adresse.");
        return;
      }
      resetAddressForm();
      setShowAddAddress(false);
    } finally {
      setSavingAddr(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMsg(null);
    if (newPassword.length < 6) {
      setPasswordMsg({ type: "err", text: t("passwordLengthError") });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMsg({ type: "err", text: t("passwordMismatchError") });
      return;
    }
    setSavingPassword(true);
    try {
      const res = await updatePassword(newPassword);
      if (!res.ok) {
        setPasswordMsg({ type: "err", text: res.error || "Erreur" });
        return;
      }
      setNewPassword("");
      setConfirmPassword("");
      setPasswordMsg({ type: "ok", text: t("passwordUpdated") });
    } finally {
      setSavingPassword(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-48 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      </div>
    );
  }

  // Protection des pages privées : écran invité si non connecté
  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-6 text-center shadow-sm space-y-4 sm:p-8">
          <h1 className="text-xl font-extrabold text-[#0B1528]">{t("guestNoticeTitle")}</h1>
          <p className="text-xs leading-relaxed text-slate-600 sm:text-sm">
            {t("guestNoticeBody")}
          </p>
          <div className="flex flex-col gap-2.5 pt-2 sm:flex-row sm:justify-center">
            <Link
              href="/mon-compte/connexion"
              className="inline-flex items-center justify-center rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
            >
              {t("goToLogin")}
            </Link>
            <Link
              href="/mon-compte/inscription"
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-bold text-[#0B1528] hover:bg-slate-50"
            >
              {t("goToRegister")}
            </Link>
          </div>
          <Link
            href="/categories"
            className="inline-block pt-1 text-xs font-semibold text-slate-500 hover:text-[#0B1528]"
          >
            {t("continueGuest")}
          </Link>
        </div>
      </div>
    );
  }

  const tabs: { key: AccountTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { key: "profile", label: t("tabProfile"), icon: User },
    { key: "addresses", label: t("tabAddresses"), icon: MapPin },
    { key: "orders", label: `${t("tabOrders")} (${orders.length})`, icon: Package },
    { key: "contact", label: t("tabContact"), icon: Phone },
    { key: "security", label: t("tabSecurity"), icon: ShieldCheck },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* En-tête Espace Personnel */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#0B1528] text-white font-extrabold text-lg">
            {(profile?.fullName || user.email || "C").charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-lg font-extrabold text-[#0B1528] sm:text-xl">
              {profile?.fullName || t("pageTitle")}
            </h1>
            <p className="truncate text-xs text-slate-500" dir="ltr">
              {user.email}
              {profile?.phone ? ` • ${profile.phone}` : ""}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={signOut}
          className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-rose-200 bg-rose-50/70 px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 cursor-pointer sm:self-auto"
        >
          <LogOut className="h-4 w-4" />
          <span>{t("logoutBtn")}</span>
        </button>
      </div>

      {/* Navigation Onglets */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-bold transition-all cursor-pointer ${
                active
                  ? "border-[#0B1528] bg-[#0B1528] text-white shadow-xs"
                  : "border-slate-200 bg-white text-slate-600 hover:border-emerald-400 hover:text-[#0B1528]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ONGLET 1 : MES INFORMATIONS PERSONNELLES */}
      {activeTab === "profile" && (
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6">
          <div className="mb-5 border-b border-slate-100 pb-3">
            <h2 className="text-base font-extrabold text-[#0B1528]">{t("tabProfile")}</h2>
            <p className="mt-1 text-xs text-slate-500">{t("autofillHint")}</p>
          </div>

          {profileMsg && (
            <div
              className={`mb-4 flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold ${
                profileMsg.type === "ok"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-rose-200 bg-rose-50 text-rose-700"
              }`}
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{profileMsg.text}</span>
            </div>
          )}

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#0B1528]">
                  {t("fullNameLabel")}
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-[#0B1528] focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#0B1528]">
                  {t("phoneLabel")}
                </label>
                <input
                  type="tel"
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0550 12 34 56"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-[#0B1528] focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#0B1528]">
                  {t("emailLabel")}
                </label>
                <input
                  type="email"
                  dir="ltr"
                  disabled
                  value={user.email ?? ""}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#0B1528]">
                  {t("wilayaLabel")}
                </label>
                <select
                  value={wilaya}
                  onChange={(e) => setWilaya(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#0B1528] focus:border-emerald-600 focus:outline-none"
                >
                  {WILAYAS_ALGERIE.map((w) => (
                    <option key={w} value={w}>
                      {localizeWilaya(w, locale)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#0B1528]">
                  {t("communeLabel")}
                </label>
                <input
                  type="text"
                  value={commune}
                  onChange={(e) => setCommune(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-[#0B1528] focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#0B1528]">
                  {t("addressLabel")}
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-[#0B1528] focus:border-emerald-600 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#0B1528]">
                {t("instructionsLabel")}
              </label>
              <textarea
                rows={2}
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder={t("instructionsPlaceholder")}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-[#0B1528] focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
            >
              <Save className="h-4 w-4" />
              <span>{t("saveProfileBtn")}</span>
            </button>
          </form>
        </section>
      )}

      {/* ONGLET 2 : MES ADRESSES DE LIVRAISON */}
      {activeTab === "addresses" && (
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs space-y-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-base font-extrabold text-[#0B1528]">
                {t("addressesTitle")}
              </h2>
              <p className="mt-1 text-xs text-slate-500">{t("addressesSubtitle")}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                if (showAddAddress) {
                  setShowAddAddress(false);
                  resetAddressForm();
                } else {
                  resetAddressForm();
                  setShowAddAddress(true);
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>{t("addAddressBtn")}</span>
            </button>
          </div>

          {showAddAddress && (
            <form
              onSubmit={handleAddAddress}
              className="rounded-2xl border border-emerald-200 bg-emerald-50/30 p-4 space-y-3"
            >
              {addrError && (
                <p className="text-xs font-semibold text-rose-600">{addrError}</p>
              )}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#0B1528]">
                    {t("addressLabelTitle")}
                  </label>
                  <input
                    type="text"
                    required
                    value={addrLabel}
                    onChange={(e) => setAddrLabel(e.target.value)}
                    placeholder="Domicile"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-[#0B1528]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#0B1528]">
                    {t("fullNameLabel")}
                  </label>
                  <input
                    type="text"
                    required
                    value={addrFullName}
                    onChange={(e) => setAddrFullName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-[#0B1528]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#0B1528]">
                    {t("phoneLabel")}
                  </label>
                  <input
                    type="tel"
                    dir="ltr"
                    required
                    value={addrPhone}
                    onChange={(e) => setAddrPhone(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-[#0B1528]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#0B1528]">
                    {t("wilayaLabel")}
                  </label>
                  <select
                    value={addrWilaya}
                    onChange={(e) => setAddrWilaya(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-[#0B1528]"
                  >
                    {WILAYAS_ALGERIE.map((w) => (
                      <option key={w} value={w}>
                        {localizeWilaya(w, locale)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#0B1528]">
                    {t("communeLabel")}
                  </label>
                  <input
                    type="text"
                    value={addrCommune}
                    onChange={(e) => setAddrCommune(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-[#0B1528]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#0B1528]">
                    {t("addressLabel")}
                  </label>
                  <input
                    type="text"
                    required
                    value={addrStreet}
                    onChange={(e) => setAddrStreet(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-[#0B1528]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#0B1528]">
                  {t("instructionsLabel")}
                </label>
                <input
                  type="text"
                  value={addrInstructions}
                  onChange={(e) => setAddrInstructions(e.target.value)}
                  placeholder={t("instructionsPlaceholder")}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-[#0B1528]"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#0B1528] cursor-pointer">
                <input
                  type="checkbox"
                  checked={addrIsDefault}
                  onChange={(e) => setAddrIsDefault(e.target.checked)}
                />
                <span>{t("setDefaultBtn")}</span>
              </label>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddAddress(false);
                    resetAddressForm();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  <span>{t("cancelBtn")}</span>
                </button>
                <button
                  type="submit"
                  disabled={savingAddr}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>{t("saveProfileBtn")}</span>
                </button>
              </div>
            </form>
          )}

          {addresses.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
              {t("noAddressesYet")}
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {addresses.map((addr) => (
                <div
                  key={addr.id}
                  className={`rounded-2xl border p-4 space-y-2 ${
                    addr.isDefault
                      ? "border-emerald-300 bg-emerald-50/40"
                      : "border-slate-200 bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-extrabold text-[#0B1528]">
                        {addr.label}
                      </span>
                      {addr.isDefault && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                          <Star className="h-2.5 w-2.5 fill-current" />
                          {t("defaultBadge")}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      {!addr.isDefault && (
                        <button
                          type="button"
                          onClick={() => updateAddress(addr.id, { isDefault: true })}
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-[#0B1528] hover:border-emerald-500 cursor-pointer"
                        >
                          {t("setDefaultBtn")}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleEditAddressClick(addr)}
                        title={t("editBtn")}
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:border-emerald-500 hover:text-emerald-700 cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteAddress(addr.id)}
                        title={t("deleteBtn")}
                        className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-xs font-bold text-slate-700">
                    {addr.fullName} • <span dir="ltr">{addr.phone}</span>
                  </p>
                  <p className="text-xs text-slate-600">
                    {localizeWilaya(addr.wilaya, locale)}
                    {addr.commune ? ` — ${addr.commune}` : ""}
                  </p>
                  <p className="text-xs text-slate-500">{addr.address}</p>
                  {addr.instructions && (
                    <p className="text-[11px] italic text-slate-400">{addr.instructions}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* ONGLET 3 : MES COMMANDES & SUIVI */}
      {activeTab === "orders" && (
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs space-y-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-base font-extrabold text-[#0B1528]">{t("ordersTitle")}</h2>
              <p className="mt-1 text-xs text-slate-500">{t("ordersSubtitle")}</p>
            </div>
            <button
              type="button"
              onClick={loadOrders}
              disabled={ordersLoading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-[#0B1528] hover:bg-slate-50 cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${ordersLoading ? "animate-spin" : ""}`} />
              <span>{t("refreshOrders")}</span>
            </button>
          </div>

          {orders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 p-8 text-center space-y-3">
              <p className="text-xs font-semibold text-slate-500">{t("noOrdersYet")}</p>
              <Link
                href="/categories"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
              >
                {t("browseCatalog")}
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((ord) => {
                const isExpanded = expandedOrderRef === ord.reference;
                return (
                  <div
                    key={ord.reference}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50/80 px-4 py-3.5">
                      <div className="space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-extrabold text-[#0B1528]" dir="ltr">
                            {ord.reference}
                          </span>
                          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                            {tAdminStatus(ord.status)}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500">
                          {formatLocalizedDate(ord.createdAtISO, locale)} • {ord.paymentMethodLabel}
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="text-end">
                          <p className="text-xs font-extrabold text-[#0B1528]" dir="ltr">
                            {formatLocalizedPriceDA(ord.totalDA, locale)}
                          </p>
                          <p className="text-[10px] text-slate-500" dir="ltr">
                            {t("orderRestLabel")}: {formatLocalizedPriceDA(ord.remainingDA, locale)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedOrderRef(isExpanded ? null : ord.reference)
                          }
                          className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100 cursor-pointer"
                        >
                          {isExpanded ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="space-y-4 border-t border-slate-100 p-4">
                        <OrderTrackerTimeline
                          order={ord}
                          compact
                          showFullPageLink
                        />

                        <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs text-slate-600">
                          <p className="font-bold text-[#0B1528]">
                            {ord.customerName} • <span dir="ltr">{ord.phone}</span>
                          </p>
                          <p>
                            {localizeWilaya(ord.wilaya, locale)}
                            {ord.commune ? ` — ${ord.commune}` : ""} — {ord.address}
                          </p>
                        </div>

                        <div className="divide-y divide-slate-100">
                          {ord.items.map((item, idx) => {
                            const locProd = localizeProduct(item.product, locale);
                            return (
                              <div
                                key={`${ord.reference}-${item.product.id}-${idx}`}
                                className="flex items-center justify-between gap-3 py-2.5 text-xs"
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  <img
                                    src={item.product.image}
                                    alt={locProd.name}
                                    className="h-11 w-14 shrink-0 rounded-lg border border-slate-100 bg-slate-50 object-cover"
                                  />
                                  <div className="min-w-0">
                                    <p className="truncate font-bold text-[#0B1528]">
                                      {locProd.name}
                                    </p>
                                    <p className="text-[11px] text-slate-500">
                                      ×{item.quantity}
                                      {item.selectedColor ? ` • ${item.selectedColor}` : ""}
                                    </p>
                                    <WarrantyBadge
                                      warrantyInput={item.product}
                                      locale={locale}
                                      variant="badge"
                                      className="mt-1"
                                    />
                                  </div>
                                </div>
                                <span className="shrink-0 font-extrabold text-[#0B1528]" dir="ltr">
                                  {formatLocalizedPriceDA(
                                    item.product.priceDA * item.quantity,
                                    locale
                                  )}
                                </span>
                              </div>
                            );
                          })}
                        </div>

                        <div className="flex justify-end border-t border-slate-100 pt-3">
                          <Link
                            href={`/suivi-commande?ref=${encodeURIComponent(ord.reference)}&phone=${encodeURIComponent(ord.phone)}`}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B1528] px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
                          >
                            <Truck className="h-3.5 w-3.5 text-emerald-400" />
                            <span>{t("trackOrderBtn")}</span>
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* ONGLET 4 : MES INFORMATIONS DE CONTACT */}
      {activeTab === "contact" && (
        <section className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs space-y-3">
            <h2 className="text-base font-extrabold text-[#0B1528]">{t("contactCardTitle")}</h2>
            <p className="text-xs leading-relaxed text-slate-500">{t("contactCardDesc")}</p>
            <div className="space-y-2 border-t border-slate-100 pt-3 text-xs text-slate-700">
              <p className="flex items-center gap-2">
                <User className="h-4 w-4 text-emerald-600" />
                <strong>{profile?.fullName || fullName}</strong>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-emerald-600" />
                <span dir="ltr">{user.email}</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-emerald-600" />
                <span dir="ltr">{profile?.phone || phone || "—"}</span>
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-emerald-600" />
                <span>
                  {localizeWilaya(profile?.wilaya || wilaya, locale)}
                  {profile?.commune ? ` — ${profile.commune}` : ""}
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab("profile")}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-[#0B1528] hover:border-emerald-500 cursor-pointer"
            >
              {t("tabProfile")}
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-[#0B1528] p-6 text-white shadow-2xs space-y-3">
            <div className="flex items-center gap-2 text-emerald-400">
              <Headphones className="h-5 w-5" />
              <h2 className="text-base font-extrabold">{t("storeSupportTitle")}</h2>
            </div>
            <p className="text-xs text-slate-300" dir="ltr">
              Tél : {BARIDIMOB_OFFICIAL_ACCOUNT.whatsappDisplay} • Email : electromenagermonde@gmail.com
            </p>
            <div className="flex flex-wrap gap-2">
              <a
                href={BARIDIMOB_OFFICIAL_ACCOUNT.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-500"
              >
                <span>WhatsApp</span>
              </a>
              <a
                href={STORE_SOCIAL_LINKS.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/20"
              >
                <span>Facebook</span>
              </a>
              <a
                href={STORE_SOCIAL_LINKS.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/20"
              >
                <span>Instagram</span>
              </a>
            </div>
          </div>
        </section>
      )}

      {/* ONGLET 5 : SÉCURITÉ & DÉCONNEXION */}
      {activeTab === "security" && (
        <section className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs space-y-4">
            <h2 className="text-base font-extrabold text-[#0B1528]">
              {t("resetNewPasswordTitle")}
            </h2>
            {passwordMsg && (
              <p
                className={`rounded-xl border px-3 py-2 text-xs font-semibold ${
                  passwordMsg.type === "ok"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "border-rose-200 bg-rose-50 text-rose-700"
                }`}
              >
                {passwordMsg.text}
              </p>
            )}
            <form onSubmit={handleUpdatePassword} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#0B1528]">
                  {t("newPasswordLabel")}
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[#0B1528]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#0B1528]">
                  {t("confirmPasswordLabel")}
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[#0B1528]"
                />
              </div>
              <button
                type="submit"
                disabled={savingPassword}
                className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
              >
                {t("updatePasswordBtn")}
              </button>
            </form>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs space-y-4">
            <h2 className="text-base font-extrabold text-[#0B1528]">{t("logoutTitle")}</h2>
            <p className="text-xs leading-relaxed text-slate-600">{t("logoutDesc")}</p>
            <button
              type="button"
              onClick={signOut}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-rose-700 cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span>{t("logoutBtn")}</span>
            </button>
          </div>
        </section>
      )}
    </div>
  );
}

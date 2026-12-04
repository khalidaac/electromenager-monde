"use client";

import React, { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import {
  Database,
  Download,
  Landmark,
  RotateCcw,
  Save,
  ShieldCheck,
  Store,
  Upload,
} from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { useAdmin } from "@/lib/admin/AdminContext";
import type { AdminSettings } from "@/lib/admin/types";

export default function AdminSettingsPage() {
  const {
    settings,
    supabaseStatus,
    syncWithSupabase,
    updateSettings,
    resetDemoData,
    exportSnapshotJson,
    importSnapshotJson,
  } = useAdmin();
  const t = useTranslations("Admin.settingsPage");

  const [form, setForm] = useState<AdminSettings>(settings);
  const [importError, setImportError] = useState<string | null>(null);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(form);
  };

  const handleExportBackup = () => {
    const json = exportSnapshotJson();
    const blob = new Blob([json], { type: "application/json;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `electromenager-monde-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        const ok = importSnapshotJson(reader.result);
        if (!ok) {
          setImportError(t("importError"));
        }
      }
    };
    reader.readAsText(file);
  };

  return (
    <AdminShell title={t("title")} subtitle={t("subtitle")}>
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Identité boutique */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Store className="h-4.5 w-4.5 text-emerald-600" />
            <h2 className="text-sm font-extrabold text-[#0B1528]">
              {t("identityTitle")}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 text-xs">
            <div>
              <label className="mb-1 block font-bold text-[#0B1528]">{t("storeName")}</label>
              <input
                type="text"
                value={form.storeName}
                onChange={(e) => setForm({ ...form, storeName: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-[#0B1528]"
              />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#0B1528]">{t("legalName")}</label>
              <input
                type="text"
                value={form.legalName}
                onChange={(e) => setForm({ ...form, legalName: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-[#0B1528]"
              />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#0B1528]">{t("officialEmail")}</label>
              <input
                type="email"
                dir="ltr"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-[#0B1528]"
              />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#0B1528]">{t("phone")}</label>
              <input
                type="text"
                dir="ltr"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-[#0B1528]"
              />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#0B1528]">
                {t("whatsappDisplay")}
              </label>
              <input
                type="text"
                dir="ltr"
                value={form.whatsappDisplay}
                onChange={(e) => setForm({ ...form, whatsappDisplay: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-[#0B1528]"
              />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#0B1528]">
                {t("deliveryDelay")}
              </label>
              <input
                type="text"
                value={form.deliveryDelayText}
                onChange={(e) => setForm({ ...form, deliveryDelayText: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-[#0B1528]"
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="mb-1 block font-bold text-[#0B1528]">
                {t("storeAddress")}
              </label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-[#0B1528]"
              />
            </div>
          </div>
        </section>

        {/* BaridiMob & Formules */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <Landmark className="h-4.5 w-4.5 text-emerald-600" />
              <h2 className="text-sm font-extrabold text-[#0B1528]">
                {t("baridiTitle")}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3 text-xs">
              <div className="sm:col-span-2">
                <label className="mb-1 block font-bold text-[#0B1528]">
                  {t("officialRip")}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={form.baridimobRip}
                  onChange={(e) => setForm({ ...form, baridimobRip: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 font-mono text-sm text-[#0B1528]"
                />
              </div>
              <div>
                <label className="mb-1 block font-bold text-[#0B1528]">{t("cle")}</label>
                <input
                  type="text"
                  dir="ltr"
                  value={form.baridimobCle}
                  onChange={(e) => setForm({ ...form, baridimobCle: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 font-mono text-sm text-[#0B1528]"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="mb-1 block font-bold text-[#0B1528]">{t("holder")}</label>
                <input
                  type="text"
                  value={form.baridimobHolder}
                  onChange={(e) => setForm({ ...form, baridimobHolder: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-[#0B1528]"
                />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <ShieldCheck className="h-4.5 w-4.5 text-emerald-600" />
              <h2 className="text-sm font-extrabold text-[#0B1528]">
                {t("rulesTitle")}
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-3.5 text-xs">
              <div>
                <label className="mb-1 block font-bold text-[#0B1528]">
                  {t("defaultWarranty")}
                </label>
                <input
                  type="number"
                  dir="ltr"
                  value={form.defaultWarrantyMonths}
                  onChange={(e) =>
                    setForm({ ...form, defaultWarrantyMonths: Number(e.target.value) || 24 })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[#0B1528]"
                />
              </div>
              <div>
                <label className="mb-1 block font-bold text-[#0B1528]">
                  {t("advanceFixedThreshold")}
                </label>
                <input
                  type="number"
                  dir="ltr"
                  value={form.advanceThresholdDA}
                  onChange={(e) =>
                    setForm({ ...form, advanceThresholdDA: Number(e.target.value) || 25000 })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[#0B1528]"
                />
              </div>
              <div>
                <label className="mb-1 block font-bold text-[#0B1528]">
                  {t("advanceRate")}
                </label>
                <input
                  type="number"
                  dir="ltr"
                  value={form.advanceRatePercent}
                  onChange={(e) =>
                    setForm({ ...form, advanceRatePercent: Number(e.target.value) || 25 })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[#0B1528]"
                />
              </div>
              <div>
                <label className="mb-1 block font-bold text-[#0B1528]">
                  {t("lowStockThreshold")}
                </label>
                <input
                  type="number"
                  dir="ltr"
                  value={form.lowStockDefaultThreshold}
                  onChange={(e) =>
                    setForm({ ...form, lowStockDefaultThreshold: Number(e.target.value) || 4 })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[#0B1528]"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-4 pt-1 text-xs font-semibold text-[#0B1528]">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.enableCashFormula}
                  onChange={(e) =>
                    setForm({ ...form, enableCashFormula: e.target.checked })
                  }
                />
                {t("enableF1")}
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.enableAdvanceFormula}
                  onChange={(e) =>
                    setForm({ ...form, enableAdvanceFormula: e.target.checked })
                  }
                />
                {t("enableF2")}
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.enableFaciliteFormula}
                  onChange={(e) =>
                    setForm({ ...form, enableFaciliteFormula: e.target.checked })
                  }
                />
                {t("enableF3")}
              </label>
            </div>
          </section>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-700 cursor-pointer"
          >
            <Save className="h-4 w-4" />
            {t("saveSettings")}
          </button>
        </div>
      </form>

      {/* Persistance, Sauvegarde & Connexion Supabase */}
      <section className="mt-6 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Database className="h-4.5 w-4.5 text-emerald-600" />
            <h2 className="text-sm font-extrabold text-[#0B1528]">
              {t("supabaseTitle")}
            </h2>
          </div>

          <span
            className={`inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-bold ${
              supabaseStatus === "connected"
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : supabaseStatus === "schema_missing"
                  ? "border-amber-200 bg-amber-50 text-amber-800"
                  : supabaseStatus === "connecting"
                    ? "border-slate-200 bg-slate-50 text-slate-600"
                    : "border-rose-200 bg-rose-50 text-rose-700"
            }`}
          >
            {supabaseStatus === "connected"
              ? t("statusConnected")
              : supabaseStatus === "schema_missing"
                ? t("statusSchemaMissing")
                : supabaseStatus === "connecting"
                  ? t("statusConnecting")
                  : t("statusOffline")}
          </span>
        </div>

        <p className="text-xs leading-relaxed text-slate-600">
          {supabaseStatus === "schema_missing"
            ? t("schemaMissingDesc")
            : t("connectedDesc")}
        </p>

        {importError && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700">
            {importError}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => void syncWithSupabase()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
          >
            <Database className="h-4 w-4" />
            {t("syncBtn")}
          </button>
          <button
            type="button"
            onClick={handleExportBackup}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-bold text-[#0B1528] hover:bg-slate-100 cursor-pointer"
          >
            <Download className="h-4 w-4 text-emerald-600" />
            {t("exportJson")}
          </button>

          <label className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-bold text-[#0B1528] hover:bg-slate-100 cursor-pointer">
            <Upload className="h-4 w-4 text-sky-600" />
            {t("importJson")}
            <input
              type="file"
              accept="application/json"
              onChange={handleImportBackup}
              className="hidden"
            />
          </label>

          <button
            type="button"
            onClick={() => {
              if (window.confirm(t("resetDemoConfirm"))) {
                resetDemoData();
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            {t("resetDemoBtn")}
          </button>
        </div>
      </section>
    </AdminShell>
  );
}

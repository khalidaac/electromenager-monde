"use client";

import React, { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import {
  Edit3,
  Plus,
  Save,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import { BrandLogoMark } from "@/components/brands/BrandLogoMark";
import { WarrantyBadge } from "@/components/ui/WarrantyBadge";
import {
  buildWarrantyFieldsForOrigin,
  getDefaultBrandOrigin,
  resolveProductWarranty,
} from "@/data/warranty";
import { useAdmin } from "@/lib/admin/AdminContext";
import { useAdminI18n } from "@/lib/admin/AdminI18nContext";
import type { AdminBrand } from "@/lib/admin/types";
import { slugifyFR } from "@/lib/admin/utils";
import { localizeOfficialBrand } from "@/lib/i18n/localize";
import type { BrandOrigin } from "@/types/ecommerce";

export default function AdminBrandsPage() {
  const {
    brands,
    createBrand,
    updateBrand,
    deleteBrand,
  } = useAdmin();
  const { adminLocale } = useAdminI18n();
  const t = useTranslations("Admin.brandsPage");
  const tCommon = useTranslations("Admin.common");

  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminBrand | null>(null);

  const [displayName, setDisplayName] = useState("");
  const [description, setDescription] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [brandOrigin, setBrandOrigin] = useState<BrandOrigin>("local");

  const filteredBrands = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return brands;
    return brands.filter((b) => {
      const localized = localizeOfficialBrand(b, adminLocale);
      return (
        b.displayName.toLowerCase().includes(q) ||
        b.tagline.toLowerCase().includes(q) ||
        localized.tagline.toLowerCase().includes(q) ||
        b.slug.toLowerCase().includes(q)
      );
    });
  }, [brands, search, adminLocale]);

  const openCreate = () => {
    setEditing(null);
    setDisplayName("");
    setDescription("");
    setLogoUrl("");
    setBrandOrigin("local");
    setModalOpen(true);
  };

  const openEdit = (brand: AdminBrand) => {
    setEditing(brand);
    setDisplayName(brand.displayName);
    setDescription(brand.description);
    setLogoUrl(brand.logoUrl ?? "");
    setBrandOrigin(
      brand.brandOrigin ??
        (typeof brand.warrantyMonths === "number" && brand.warrantyMonths < 24
          ? "imported"
          : getDefaultBrandOrigin(brand.slug))
    );
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) return;
    const warrantyFields = buildWarrantyFieldsForOrigin(brandOrigin, 24);

    const payload = {
      displayName: displayName.trim(),
      wordmark: displayName.trim().toUpperCase(),
      tagline: editing?.tagline ?? "",
      description:
        description.trim() ||
        `Produits authentiques ${displayName.trim()}, neufs et scellés.`,
      logoUrl: logoUrl.trim() || undefined,
      styleVariant: editing?.styleVariant ?? ("default" as const),
      ...warrantyFields,
      categorySlugs: editing?.categorySlugs ?? [],
      officialBadge: editing?.officialBadge ?? true,
      popular: editing?.popular ?? false,
      featured: editing?.featured ?? false,
      active: editing?.active ?? true,
      translations: editing?.translations,
    };

    if (editing) {
      updateBrand(editing.id, payload);
    } else {
      createBrand({
        ...payload,
        slug: slugifyFR(displayName.trim()),
      });
    }
    setModalOpen(false);
  };

  return (
    <AdminShell
      title={t("title")}
      subtitle={t("subtitle")}
      actions={
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          {t("newBrand")}
        </button>
      }
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("searchPlaceholder")}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 ps-9 pe-3 text-xs sm:text-sm text-[#0B1528] focus:border-emerald-600 focus:bg-white focus:outline-none"
          />
        </div>
        <span className="text-xs font-semibold text-slate-500">
          {t("registeredCount", { count: filteredBrands.length })}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filteredBrands.map((brand) => {
          const localizedBrand = localizeOfficialBrand(brand, adminLocale);
          return (
            <div
              key={brand.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-11 w-16 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white p-1.5 shadow-2xs">
                      <BrandLogoMark brand={brand} compact />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-extrabold text-[#0B1528]">
                        {brand.displayName}
                      </h3>
                      <p className="text-[11px] font-semibold text-emerald-700">
                        {localizedBrand.tagline}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(brand)}
                      className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 cursor-pointer"
                      title={tCommon("edit")}
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (
                          window.confirm(
                            t("deleteConfirm", { name: brand.displayName })
                          )
                        ) {
                          deleteBrand(brand.id);
                        }
                      }}
                      className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer"
                      title={tCommon("delete")}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-slate-500">
                  {localizedBrand.description}
                </p>

                {/* Origine & Garantie modifiable par marque */}
                {(() => {
                  const wInfo = resolveProductWarranty(
                    {
                      brandSlug: brand.slug,
                      brand: brand.displayName,
                      brandOrigin: brand.brandOrigin,
                      warrantyType: brand.warrantyType,
                      warrantyDuration: brand.warrantyDuration,
                      warrantyUnit: brand.warrantyUnit,
                      warrantyMonths: brand.warrantyMonths,
                    },
                    adminLocale
                  );

                  return (
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2">
                      <WarrantyBadge
                        warrantyInput={{
                          brandSlug: brand.slug,
                          brandOrigin: wInfo.origin,
                          warrantyType: wInfo.warrantyType,
                          warrantyDuration: wInfo.duration,
                          warrantyUnit: wInfo.unit,
                        }}
                        locale={adminLocale}
                        variant="badge"
                      />
                      <select
                        aria-label={`${t("warranty")} ${brand.displayName}`}
                        value={wInfo.origin}
                        onChange={(e) => {
                          const nextOrigin = e.target.value as BrandOrigin;
                          const fields = buildWarrantyFieldsForOrigin(nextOrigin);
                          updateBrand(brand.id, { ...fields });
                        }}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-[#0B1528] focus:border-emerald-600 focus:outline-none cursor-pointer"
                      >
                        <option value="local">{t("originLocalOption")}</option>
                        <option value="imported">{t("originImportedOption")}</option>
                      </select>
                    </div>
                  );
                })()}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modale CRUD marque */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs"
            onClick={() => setModalOpen(false)}
          />
          <div className="relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-extrabold text-[#0B1528]">
                {editing ? t("editModal") : t("newModal")}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label={tCommon("close")}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
              <div>
                <label className="mb-1 block font-bold text-[#0B1528]">
                  {t("displayName")}
                </label>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[#0B1528]"
                />
              </div>

              <div>
                <label className="mb-1 block font-bold text-[#0B1528]">
                  {t("originLabel")}
                </label>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setBrandOrigin("local")}
                    className={`rounded-xl border px-3 py-2.5 text-xs font-bold text-start cursor-pointer ${
                      brandOrigin === "local"
                        ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {t("monthsUnit", { months: 24 })}
                  </button>
                  <button
                    type="button"
                    onClick={() => setBrandOrigin("imported")}
                    className={`rounded-xl border px-3 py-2.5 text-xs font-bold text-start cursor-pointer ${
                      brandOrigin === "imported"
                        ? "border-amber-500 bg-amber-50 text-amber-800"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {t("warrantyImported24h")}
                  </button>
                </div>
              </div>

              <ImageUploadField
                label={t("customLogo")}
                optional
                value={logoUrl}
                onChange={setLogoUrl}
                folder="/images/brands"
              />

              <div>
                <label className="mb-1 block font-bold text-[#0B1528]">
                  {t("description")}
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[#0B1528]"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 font-bold text-slate-600 cursor-pointer"
                >
                  {tCommon("cancel")}
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 font-bold text-white hover:bg-emerald-700 cursor-pointer"
                >
                  <Save className="h-3.5 w-3.5" />
                  {tCommon("save")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}

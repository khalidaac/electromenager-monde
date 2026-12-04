"use client";

import React, { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import {
  Award,
  Edit3,
  FolderTree,
  Languages,
  Plus,
  Save,
  Search,
  ShieldCheck,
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
import {
  formatLocalizedPriceDA,
  localizeCategory,
  localizeOfficialBrand,
  localizeProduct,
} from "@/lib/i18n/localize";
import type {
  BrandOrigin,
  LocalizedEntityContent,
  OfficialBrand,
} from "@/types/ecommerce";

export default function AdminBrandsPage() {
  const {
    brands,
    categories,
    products,
    createBrand,
    updateBrand,
    deleteBrand,
    addCategoryToBrand,
    removeCategoryFromBrand,
  } = useAdmin();
  const { adminLocale } = useAdminI18n();
  const t = useTranslations("Admin.brandsPage");
  const tCommon = useTranslations("Admin.common");

  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminBrand | null>(null);
  const [selectedBrandSlug, setSelectedBrandSlug] = useState<string | null>(null);

  const [displayName, setDisplayName] = useState("");
  const [wordmark, setWordmark] = useState("");
  const [tagline, setTagline] = useState("");
  const [description, setDescription] = useState("");
  const [taglineEn, setTaglineEn] = useState("");
  const [taglineAr, setTaglineAr] = useState("");
  const [descEn, setDescEn] = useState("");
  const [descAr, setDescAr] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [styleVariant, setStyleVariant] = useState<OfficialBrand["styleVariant"]>("default");
  const [brandOrigin, setBrandOrigin] = useState<BrandOrigin>("local");
  const [categorySlugs, setCategorySlugs] = useState<string[]>([]);
  const [officialBadge, setOfficialBadge] = useState(true);
  const [featured, setFeatured] = useState(true);
  const [active, setActive] = useState(true);
  const [brandCatSelect, setBrandCatSelect] = useState<Record<string, string>>({});
  const [brandCustomCatInput, setBrandCustomCatInput] = useState<Record<string, string>>({});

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
    setWordmark("");
    setTagline("Électroménager certifié");
    setDescription("");
    setTaglineEn("");
    setTaglineAr("");
    setDescEn("");
    setDescAr("");
    setLogoUrl("");
    setStyleVariant("default");
    setBrandOrigin("local");
    setCategorySlugs([]);
    setOfficialBadge(true);
    setFeatured(false);
    setActive(true);
    setModalOpen(true);
  };

  const openEdit = (brand: AdminBrand) => {
    setEditing(brand);
    setDisplayName(brand.displayName);
    setWordmark(brand.wordmark);
    setTagline(brand.tagline);
    setDescription(brand.description);
    setTaglineEn(brand.translations?.en?.tagline ?? "");
    setTaglineAr(brand.translations?.ar?.tagline ?? "");
    setDescEn(brand.translations?.en?.description ?? "");
    setDescAr(brand.translations?.ar?.description ?? "");
    setLogoUrl(brand.logoUrl ?? "");
    setStyleVariant(brand.styleVariant);
    setBrandOrigin(
      brand.brandOrigin ??
        (typeof brand.warrantyMonths === "number" && brand.warrantyMonths < 24
          ? "imported"
          : getDefaultBrandOrigin(brand.slug))
    );
    setCategorySlugs(brand.categorySlugs ?? []);
    setOfficialBadge(Boolean(brand.officialBadge));
    setFeatured(brand.featured);
    setActive(brand.active);
    setModalOpen(true);
  };

  const toggleModalCategory = (slug: string) => {
    setCategorySlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) return;
    const warrantyFields = buildWarrantyFieldsForOrigin(brandOrigin);

    const buildEntry = (
      tg: string,
      d: string,
      existing?: LocalizedEntityContent
    ): LocalizedEntityContent | undefined => {
      const next: LocalizedEntityContent = { ...existing };
      if (tg.trim()) next.tagline = tg.trim();
      else delete next.tagline;
      if (d.trim()) next.description = d.trim();
      else delete next.description;
      return Object.keys(next).length > 0 ? next : undefined;
    };

    const enEntry = buildEntry(taglineEn, descEn, editing?.translations?.en);
    const arEntry = buildEntry(taglineAr, descAr, editing?.translations?.ar);
    const translations =
      enEntry || arEntry
        ? {
            ...(editing?.translations ?? {}),
            ...(enEntry ? { en: enEntry } : {}),
            ...(arEntry ? { ar: arEntry } : {}),
          }
        : undefined;

    const payload = {
      displayName: displayName.trim(),
      wordmark: wordmark.trim() || displayName.trim().toUpperCase(),
      tagline: tagline.trim() || "Partenaire officiel",
      description:
        description.trim() ||
        `Produits authentiques ${displayName.trim()}, neufs et scellés.`,
      logoUrl: logoUrl.trim() || undefined,
      styleVariant,
      ...warrantyFields,
      categorySlugs,
      officialBadge,
      popular: featured,
      featured,
      active,
      translations,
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

  const selectedBrandProducts = useMemo(() => {
    if (!selectedBrandSlug) return [];
    return products.filter((p) => p.brandSlug === selectedBrandSlug);
  }, [products, selectedBrandSlug]);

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
          const brandProducts = products.filter((p) => p.brandSlug === brand.slug);
          const localizedBrand = localizeOfficialBrand(brand, adminLocale);
          return (
            <div
              key={brand.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    {brand.logoUrl ? (
                      <img
                        src={brand.logoUrl}
                        alt={brand.displayName}
                        className="h-10 w-10 rounded-xl border border-slate-200 object-contain p-1"
                      />
                    ) : (
                      <div className="flex h-10 items-center rounded-xl border border-slate-200 bg-slate-50 px-3">
                        <BrandLogoMark brand={brand} compact />
                      </div>
                    )}
                    <div>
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
                        <option value="local">{t("monthsUnit", { months: 24 })}</option>
                        <option value="imported">{t("warrantyImported24h")}</option>
                      </select>
                    </div>
                  );
                })()}

                {/* Catégories associées à la marque */}
                {(() => {
                  const assignedSlugs = brand.categorySlugs ?? [];
                  const availableCats = categories.filter(
                    (c) => !assignedSlugs.includes(c.slug)
                  );
                  const selectedOpt =
                    brandCatSelect[brand.id] ??
                    (availableCats.length > 0 ? availableCats[0].slug : "__new__");
                  const isCustomMode =
                    selectedOpt === "__new__" || availableCats.length === 0;

                  return (
                    <div className="mt-4 border-t border-slate-100 pt-3">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        <FolderTree className="h-3.5 w-3.5 text-emerald-600" />
                        {t("categoriesCount", { count: assignedSlugs.length })}
                      </div>

                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {assignedSlugs.length === 0 ? (
                          <span className="text-[11px] italic text-slate-400">
                            {t("noCategories")}
                          </span>
                        ) : (
                          assignedSlugs.map((slug) => {
                            const catObj = categories.find((c) => c.slug === slug);
                            return (
                              <span
                                key={slug}
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-[#0B1528]"
                              >
                                {catObj
                                  ? localizeCategory(catObj, adminLocale).name
                                  : slug}
                                <button
                                  type="button"
                                  onClick={() => removeCategoryFromBrand(brand.id, slug)}
                                  className="text-slate-400 hover:text-rose-600 cursor-pointer"
                                  title={t("removeCat")}
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              </span>
                            );
                          })
                        )}
                      </div>

                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          const valueToAdd = isCustomMode
                            ? brandCustomCatInput[brand.id] ?? ""
                            : selectedOpt;
                          if (!valueToAdd.trim()) return;
                          addCategoryToBrand(brand.id, valueToAdd);
                          setBrandCustomCatInput((prev) => ({
                            ...prev,
                            [brand.id]: "",
                          }));
                          setBrandCatSelect((prev) => {
                            const next = { ...prev };
                            delete next[brand.id];
                            return next;
                          });
                        }}
                        className="mt-2.5 space-y-2"
                      >
                        <div className="flex gap-1.5">
                          <select
                            aria-label={`${t("brandCategories")} ${brand.displayName}`}
                            value={selectedOpt}
                            onChange={(e) =>
                              setBrandCatSelect((prev) => ({
                                ...prev,
                                [brand.id]: e.target.value,
                              }))
                            }
                            className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-[#0B1528] focus:border-emerald-600 focus:bg-white focus:outline-none"
                          >
                            {availableCats.map((cat) => (
                              <option key={cat.id} value={cat.slug}>
                                {localizeCategory(cat, adminLocale).name}
                              </option>
                            ))}
                            <option value="__new__">{t("createNewCatOpt")}</option>
                          </select>
                          {!isCustomMode && (
                            <button
                              type="submit"
                              className="shrink-0 rounded-xl bg-[#0B1528] px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer"
                            >
                              {tCommon("add")}
                            </button>
                          )}
                        </div>

                        {isCustomMode && (
                          <div className="flex gap-1.5">
                            <input
                              type="text"
                              value={brandCustomCatInput[brand.id] ?? ""}
                              onChange={(e) =>
                                setBrandCustomCatInput((prev) => ({
                                  ...prev,
                                  [brand.id]: e.target.value,
                                }))
                              }
                              placeholder={t("newCatPlaceholder")}
                              className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-[#0B1528] focus:border-emerald-600 focus:bg-white focus:outline-none"
                            />
                            <button
                              type="submit"
                              className="shrink-0 rounded-xl bg-[#0B1528] px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer"
                            >
                              {tCommon("add")}
                            </button>
                          </div>
                        )}
                      </form>
                    </div>
                  );
                })()}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                <div className="flex items-center gap-1.5">
                  {brand.officialBadge && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                      <Award className="h-3 w-3" />
                      {t("official")}
                    </span>
                  )}
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      brand.active
                        ? "bg-slate-100 text-[#0B1528]"
                        : "bg-rose-50 text-rose-600"
                    }`}
                  >
                    {brand.active ? t("active") : t("inactive")}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedBrandSlug(brand.slug)}
                  className="font-bold text-emerald-600 hover:underline cursor-pointer"
                >
                  {t("productsCountLink", { count: brandProducts.length })} →
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modale produits associés */}
      {selectedBrandSlug && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs"
            onClick={() => setSelectedBrandSlug(null)}
          />
          <div className="relative z-10 w-full max-w-xl rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-extrabold text-[#0B1528]">
                {t("associatedProductsTitle", { count: selectedBrandProducts.length })}
              </h2>
              <button
                type="button"
                onClick={() => setSelectedBrandSlug(null)}
                aria-label={tCommon("close")}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 max-h-96 space-y-2.5 overflow-y-auto">
              {selectedBrandProducts.length === 0 ? (
                <p className="py-8 text-center text-xs text-slate-500">
                  {t("noProductsAssociated")}
                </p>
              ) : (
                selectedBrandProducts.map((p) => {
                  const localized = localizeProduct(p, adminLocale);
                  return (
                    <div
                      key={p.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-2.5 text-xs"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={p.image}
                          alt={localized.name}
                          className="h-10 w-12 rounded-lg object-cover bg-slate-100"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-bold text-[#0B1528]">
                            {localized.name}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {t("stockPrefix", {
                              cat: localized.categoryName,
                              qty: p.stockQuantity,
                            })}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 font-extrabold text-emerald-700" dir="ltr">
                        {formatLocalizedPriceDA(p.priceDA, adminLocale)}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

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

            <form onSubmit={handleSubmit} className="mt-4 space-y-3.5 text-xs">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
                    {t("wordmark")}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={wordmark}
                    onChange={(e) => setWordmark(e.target.value)}
                    placeholder="EX: SAMSUNG"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[#0B1528]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-[#0B1528]">{t("tagline")}</label>
                  <input
                    type="text"
                    value={tagline}
                    onChange={(e) => setTagline(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[#0B1528]"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-[#0B1528]">
                    {t("typoStyle")}
                  </label>
                  <select
                    value={styleVariant}
                    onChange={(e) =>
                      setStyleVariant(e.target.value as OfficialBrand["styleVariant"])
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-[#0B1528]"
                  >
                    <option value="default">{t("standardOpt")}</option>
                    <option value="bosch">Bosch</option>
                    <option value="lg">LG</option>
                    <option value="hisense">Hisense</option>
                    <option value="moulinex">Moulinex</option>
                    <option value="whirlpool">Whirlpool</option>
                    <option value="philips">Philips</option>
                    <option value="beko">Beko</option>
                    <option value="tcl">TCL</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block font-bold text-[#0B1528]">
                  {t("originLabel")}
                </label>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setBrandOrigin("local")}
                    className={`rounded-xl border px-3 py-2 text-xs font-bold text-start cursor-pointer ${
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
                    className={`rounded-xl border px-3 py-2 text-xs font-bold text-start cursor-pointer ${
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
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[#0B1528]"
                />
              </div>

              <details className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3">
                <summary className="flex cursor-pointer items-center gap-2 font-bold text-[#0B1528]">
                  <Languages className="h-4 w-4 text-emerald-600" />
                  <span>{tCommon("translationsTitle")}</span>
                </summary>
                <p className="mt-1 text-[11px] text-slate-500">
                  {tCommon("fallbackHint")}
                </p>
                <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-slate-700">
                      {tCommon("taglineEn")}
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={taglineEn}
                      onChange={(e) => setTaglineEn(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-[#0B1528]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-slate-700">
                      {tCommon("taglineAr")}
                    </label>
                    <input
                      type="text"
                      dir="rtl"
                      value={taglineAr}
                      onChange={(e) => setTaglineAr(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-[#0B1528]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-slate-700">
                      {tCommon("descEn")}
                    </label>
                    <textarea
                      rows={2}
                      dir="ltr"
                      value={descEn}
                      onChange={(e) => setDescEn(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-[#0B1528]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-slate-700">
                      {tCommon("descAr")}
                    </label>
                    <textarea
                      rows={2}
                      dir="rtl"
                      value={descAr}
                      onChange={(e) => setDescAr(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-[#0B1528]"
                    />
                  </div>
                </div>
              </details>

              <div>
                <label className="mb-1.5 block font-bold text-[#0B1528]">
                  {t("brandCategories")}
                </label>
                <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-slate-50/70 p-2.5">
                  {categories.map((cat) => {
                    const checked = categorySlugs.includes(cat.slug);
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => toggleModalCategory(cat.slug)}
                        className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                          checked
                            ? "border-emerald-600 bg-emerald-600 text-white"
                            : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                        }`}
                      >
                        {localizeCategory(cat, adminLocale).name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <label className="inline-flex items-center gap-2 font-semibold text-[#0B1528] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={officialBadge}
                    onChange={(e) => setOfficialBadge(e.target.checked)}
                  />
                  {t("officialDistBadge")}
                </label>
                <label className="inline-flex items-center gap-2 font-semibold text-[#0B1528] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={(e) => setActive(e.target.checked)}
                  />
                  {t("active")}
                </label>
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

"use client";

import React, { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Edit3, Percent, Plus, Save, Trash2, X } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import { useAdmin } from "@/lib/admin/AdminContext";
import { useAdminI18n } from "@/lib/admin/AdminI18nContext";
import type { AdminPromotion } from "@/lib/admin/types";
import {
  formatLocalizedPriceDA,
  localizeCategory,
  localizeProduct,
  localizePromotion,
} from "@/lib/i18n/localize";
import { PROMO_CATEGORIES, type PromoCategoryKey } from "@/data/promotions";
import { resolveProductWarranty } from "@/data/warranty";
import { slugifyFR } from "@/lib/admin/utils";
import type { LocalizedEntityContent } from "@/types/ecommerce";

function inferPromoCategoryKey(slug?: string | null): PromoCategoryKey {
  const s = (slug ?? "").toLowerCase();
  if (s.includes("tv") || s.includes("tele")) return "tv";
  if (s.includes("lav") || s.includes("machine") || s.includes("vaisselle")) return "lavage";
  if (s.includes("clim") || s.includes("air") && !s.includes("fryer")) return "climatisation";
  if (
    s.includes("cuiss") ||
    s.includes("cuisin") ||
    s.includes("four") ||
    s.includes("micro") ||
    s.includes("petit") ||
    s.includes("fryer")
  ) {
    return "cuisson";
  }
  return "froid";
}

function formatLocalDateISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function isoToDisplayDate(iso?: string): string {
  if (!iso) return "";
  const match = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return iso;
  return `${match[3]}/${match[2]}/${match[1]}`;
}

function formatDateInputMask(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

function parseDisplayDateToISO(display: string): string | null {
  const trimmed = display.trim();
  const frMatch = trimmed.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (frMatch) {
    const day = Number(frMatch[1]);
    const month = Number(frMatch[2]);
    const year = Number(frMatch[3]);
    const dt = new Date(year, month - 1, day);
    if (
      dt.getFullYear() === year &&
      dt.getMonth() === month - 1 &&
      dt.getDate() === day
    ) {
      return `${frMatch[3]}-${frMatch[2]}-${frMatch[1]}`;
    }
    return null;
  }
  const isoMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoMatch) return trimmed;
  return null;
}

function getTodayISO(): string {
  return formatLocalDateISO(new Date());
}

function addDaysToISO(baseISO: string, days: number): string {
  const m = baseISO.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const d = m
    ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
    : new Date();
  d.setDate(d.getDate() + days);
  return formatLocalDateISO(d);
}

function getDefaultEndISO(): string {
  return addDaysToISO(getTodayISO(), 30);
}

export default function AdminPromotionsPage() {
  const {
    promotions,
    products,
    categories,
    createPromotion,
    updatePromotion,
    deletePromotion,
    togglePromotionActive,
  } = useAdmin();
  const { adminLocale } = useAdminI18n();
  const t = useTranslations("Admin.promotionsPage");
  const tCommon = useTranslations("Admin.common");
  const tPromoCats = useTranslations("PromotionsPage");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminPromotion | null>(null);

  const [title, setTitle] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [titleAr, setTitleAr] = useState("");
  const [brand, setBrand] = useState("SAMSUNG");
  const [categoryKey, setCategoryKey] = useState<PromoCategoryKey>("froid");
  const [selectedCategorySlug, setSelectedCategorySlug] = useState("");
  const [productId, setProductId] = useState("");
  const [originalPriceDA, setOriginalPriceDA] = useState("150000");
  const [promoPriceDA, setPromoPriceDA] = useState("125000");
  const [image, setImage] = useState("https://ik.imagekit.io/vcnui50e1l/images/cat-fridge.png");
  const [startsAt, setStartsAt] = useState(() => isoToDisplayDate(getTodayISO()));
  const [endsAt, setEndsAt] = useState(() => isoToDisplayDate(getDefaultEndISO()));
  const [dateError, setDateError] = useState<string | null>(null);
  const [active, setActive] = useState(true);

  const modalProducts = useMemo(() => {
    if (!selectedCategorySlug) return [];
    return products.filter((p) => p.categorySlug === selectedCategorySlug);
  }, [products, selectedCategorySlug]);

  const getPromoCatLabel = (key: PromoCategoryKey) => {
    if (key === "tv") return tPromoCats("catTv");
    if (key === "lavage") return tPromoCats("catWash");
    if (key === "climatisation") return tPromoCats("catAc");
    if (key === "cuisson") return tPromoCats("catKitchen");
    return tPromoCats("catFridge");
  };

  const openCreate = () => {
    setEditing(null);
    const defaultCat =
      categories.find((c) => products.some((p) => p.categorySlug === c.slug)) ??
      categories[0];
    const defaultCatSlug = defaultCat?.slug ?? "";
    setTitle("");
    setTitleEn("");
    setTitleAr("");
    setBrand("SAMSUNG");
    setCategoryKey(inferPromoCategoryKey(defaultCatSlug));
    setSelectedCategorySlug(defaultCatSlug);
    setProductId("");
    setOriginalPriceDA("150000");
    setPromoPriceDA("125000");
    setImage("https://ik.imagekit.io/vcnui50e1l/images/cat-fridge.png");
    setStartsAt(isoToDisplayDate(getTodayISO()));
    setEndsAt(isoToDisplayDate(getDefaultEndISO()));
    setDateError(null);
    setActive(true);
    setModalOpen(true);
  };

  const openEdit = (promo: AdminPromotion) => {
    setEditing(promo);
    setTitle(promo.title);
    setTitleEn(promo.translations?.en?.title ?? promo.translations?.en?.name ?? "");
    setTitleAr(promo.translations?.ar?.title ?? promo.translations?.ar?.name ?? "");
    setBrand(promo.brand);
    setCategoryKey(promo.categoryKey);
    const linked = promo.productId
      ? products.find((p) => p.id === promo.productId)
      : products.find(
          (p) =>
            p.name.trim().toLowerCase() === promo.title.trim().toLowerCase()
        );
    const fallbackCat = categories.find(
      (c) => inferPromoCategoryKey(c.slug) === promo.categoryKey
    );
    setSelectedCategorySlug(linked?.categorySlug ?? fallbackCat?.slug ?? "");
    setProductId(linked?.id ?? promo.productId ?? "");
    setOriginalPriceDA(String(promo.originalPriceDA));
    setPromoPriceDA(String(promo.promoPriceDA));
    setImage(promo.image);
    const minDate = getTodayISO();
    const safeStart = promo.startsAt && promo.startsAt >= minDate ? promo.startsAt : minDate;
    const safeEnd = promo.endsAt && promo.endsAt >= safeStart ? promo.endsAt : getDefaultEndISO();
    setStartsAt(isoToDisplayDate(safeStart));
    setEndsAt(isoToDisplayDate(safeEnd));
    setDateError(null);
    setActive(promo.active);
    setModalOpen(true);
  };

  const handleSelectCategory = (slug: string) => {
    setSelectedCategorySlug(slug);
    if (slug) {
      setCategoryKey(inferPromoCategoryKey(slug));
    }
    setProductId("");
  };

  const handleLinkProduct = (id: string) => {
    setProductId(id);
    const prod = products.find((p) => p.id === id);
    if (!prod) return;
    if (prod.categorySlug) {
      setSelectedCategorySlug(prod.categorySlug);
      setCategoryKey(inferPromoCategoryKey(prod.categorySlug));
    }
    setTitle(prod.name);
    setTitleEn(prod.translations?.en?.name ?? "");
    setTitleAr(prod.translations?.ar?.name ?? "");
    setBrand(prod.brand);
    setImage(prod.image);
    const orig = prod.originalPriceDA || prod.priceDA;
    setOriginalPriceDA(String(orig));
    setPromoPriceDA(String(Math.round(orig * 0.85)));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedStart = parseDisplayDateToISO(startsAt);
    const parsedEnd = parseDisplayDateToISO(endsAt);
    if (!parsedStart || !parsedEnd) {
      setDateError("Format de date invalide (utilisez JJ/MM/AAAA).");
      return;
    }
    if (parsedEnd < parsedStart) {
      setDateError("La date de fin doit être supérieure ou égale à la date de début.");
      return;
    }
    setDateError(null);

    const orig = Math.max(1000, Number(originalPriceDA) || 0);
    const promo = Math.max(500, Math.min(orig, Number(promoPriceDA) || 0));
    const discountPercent = Math.max(1, Math.round(((orig - promo) / orig) * 100));
    const catObj = PROMO_CATEGORIES.find((c) => c.key === categoryKey);

    const buildEntry = (
      tVal: string,
      existing?: LocalizedEntityContent
    ): LocalizedEntityContent | undefined => {
      const next: LocalizedEntityContent = { ...existing };
      if (tVal.trim()) {
        next.title = tVal.trim();
        next.name = tVal.trim();
      } else {
        delete next.title;
        delete next.name;
      }
      return Object.keys(next).length > 0 ? next : undefined;
    };

    const enEntry = buildEntry(titleEn, editing?.translations?.en);
    const arEntry = buildEntry(titleAr, editing?.translations?.ar);
    const translations =
      enEntry || arEntry
        ? {
            ...(editing?.translations ?? {}),
            ...(enEntry ? { en: enEntry } : {}),
            ...(arEntry ? { ar: arEntry } : {}),
          }
        : undefined;

    const linkedProduct = productId
      ? products.find((p) => p.id === productId)
      : undefined;
    const resolvedTitle = (linkedProduct?.name || title).trim();
    const resolvedBrand = (linkedProduct?.brand || brand).trim().toUpperCase();
    const resolvedCategoryKey = linkedProduct?.categorySlug
      ? inferPromoCategoryKey(linkedProduct.categorySlug)
      : selectedCategorySlug
        ? inferPromoCategoryKey(selectedCategorySlug)
        : categoryKey;
    const resolvedCatObj = PROMO_CATEGORIES.find(
      (c) => c.key === resolvedCategoryKey
    );
    const warrantyInfo = resolveProductWarranty(
      linkedProduct ?? {
        brand: resolvedBrand,
        brandSlug: slugifyFR(resolvedBrand),
      },
      "fr"
    );

    const payload = {
      title: resolvedTitle,
      brand: resolvedBrand,
      productId: linkedProduct?.id || productId || undefined,
      categoryKey: resolvedCategoryKey,
      categoryName: resolvedCatObj?.label ?? catObj?.label ?? "Froid",
      originalPriceDA: orig,
      promoPriceDA: promo,
      discountPercent,
      stockLabel: "En stock",
      image: image.trim() || "https://ik.imagekit.io/vcnui50e1l/images/cat-fridge.png",
      highlights: [
        `-${discountPercent}% immédiat`,
        warrantyInfo.badgeLabel,
        "Livraison 58 Wilayas",
      ],
      startsAt: parsedStart,
      endsAt: parsedEnd,
      active,
      isDemo: false,
      translations,
    };

    if (editing) {
      updatePromotion(editing.id, payload);
    } else {
      createPromotion(payload);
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
          {t("createPromo")}
        </button>
      }
    >
      <div className="mb-5 flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-2xs">
        <span className="rounded-xl bg-[#0B1528] px-3.5 py-1.5 text-xs font-bold text-white">
          {t("allPromos", { count: promotions.length })}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {promotions.map((promo) => {
          const localizedPromo = localizePromotion(promo, adminLocale);
          return (
            <div
              key={promo.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs"
            >
              <div>
                <div className="flex items-start gap-3">
                  <img
                    src={promo.image}
                    alt={localizedPromo.title}
                    className="h-16 w-20 shrink-0 rounded-xl border border-slate-200 bg-slate-50 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        dir="ltr"
                        className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-extrabold text-white"
                      >
                        <Percent className="h-3 w-3" />-{promo.discountPercent}%
                      </span>
                      <button
                        type="button"
                        onClick={() => togglePromotionActive(promo.id)}
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold cursor-pointer ${
                          promo.active
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {promo.active ? t("active") : t("paused")}
                      </button>
                    </div>
                    <p className="mt-1 text-[10px] font-bold uppercase text-emerald-700">
                      {promo.brand} • {getPromoCatLabel(promo.categoryKey)}
                    </p>
                    <h3 className="line-clamp-2 text-sm font-bold text-[#0B1528]">
                      {localizedPromo.title}
                    </h3>
                  </div>
                </div>

                <div className="mt-4 flex items-baseline justify-between rounded-xl bg-slate-50 px-3 py-2.5">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="text-base font-extrabold text-emerald-700" dir="ltr">
                      {formatLocalizedPriceDA(promo.promoPriceDA, adminLocale)}
                    </span>
                    <span className="text-xs text-slate-400 line-through" dir="ltr">
                      {formatLocalizedPriceDA(promo.originalPriceDA, adminLocale)}
                    </span>
                  </div>
                </div>

                <p className="mt-2 text-[11px] text-slate-500">
                  {t("validRange", { start: promo.startsAt, end: promo.endsAt })}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-end gap-1.5 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => openEdit(promo)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-[#0B1528] hover:bg-slate-100 cursor-pointer"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  {tCommon("edit")}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(t("deleteConfirm", { title: localizedPromo.title }))) {
                      deletePromotion(promo.id);
                    }
                  }}
                  className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer"
                  title={tCommon("delete")}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs"
            onClick={() => setModalOpen(false)}
          />
          <div className="relative z-10 max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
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
                    {t("selectCategoryLabel")}
                  </label>
                  <select
                    required
                    value={selectedCategorySlug}
                    onChange={(e) => handleSelectCategory(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-[#0B1528]"
                  >
                    <option value="">{t("allCategoriesOpt")}</option>
                    {categories.map((cat) => {
                      const count = products.filter(
                        (p) => p.categorySlug === cat.slug
                      ).length;
                      return (
                        <option key={cat.id} value={cat.slug}>
                          {localizeCategory(cat, adminLocale).name} ({count})
                        </option>
                      );
                    })}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-bold text-[#0B1528]">
                    {t("selectProductLabel")}
                  </label>
                  <select
                    required
                    disabled={!selectedCategorySlug || modalProducts.length === 0}
                    value={productId}
                    onChange={(e) => handleLinkProduct(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-[#0B1528] disabled:bg-slate-100 disabled:text-slate-400"
                  >
                    <option value="">{t("freeOfferOpt")}</option>
                    {modalProducts.map((p) => (
                      <option key={p.id} value={p.id}>
                        {localizeProduct(p, adminLocale).name} (
                        {formatLocalizedPriceDA(p.priceDA, adminLocale)})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-[#0B1528]">
                    {t("originalPriceReq")}
                  </label>
                  <input
                    type="number"
                    dir="ltr"
                    required
                    min={1000}
                    value={originalPriceDA}
                    onChange={(e) => setOriginalPriceDA(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[#0B1528]"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-[#0B1528]">
                    {t("promoPriceReq")}
                  </label>
                  <input
                    type="number"
                    dir="ltr"
                    required
                    min={500}
                    value={promoPriceDA}
                    onChange={(e) => setPromoPriceDA(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold text-emerald-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-[#0B1528]">
                    {t("startsAt")}
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    dir="ltr"
                    required
                    maxLength={10}
                    placeholder="JJ/MM/AAAA"
                    value={startsAt}
                    onChange={(e) => {
                      setDateError(null);
                      setStartsAt(formatDateInputMask(e.target.value));
                    }}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[#0B1528]"
                  />
                </div>
                <div>
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <label className="font-bold text-[#0B1528]">
                      {t("endsAt")}
                    </label>
                    <div className="flex items-center gap-1">
                      {[7, 15, 30].map((days) => (
                        <button
                          key={days}
                          type="button"
                          onClick={() => {
                            const base = parseDisplayDateToISO(startsAt) ?? getTodayISO();
                            setDateError(null);
                            setEndsAt(isoToDisplayDate(addDaysToISO(base, days)));
                          }}
                          className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600 hover:bg-emerald-50 hover:text-emerald-700 cursor-pointer"
                        >
                          +{days}j
                        </button>
                      ))}
                    </div>
                  </div>
                  <input
                    type="text"
                    inputMode="numeric"
                    dir="ltr"
                    required
                    maxLength={10}
                    placeholder="JJ/MM/AAAA"
                    value={endsAt}
                    onChange={(e) => {
                      setDateError(null);
                      setEndsAt(formatDateInputMask(e.target.value));
                    }}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[#0B1528]"
                  />
                </div>
                {dateError && (
                  <p className="sm:col-span-2 text-xs font-semibold text-rose-600">
                    {dateError}
                  </p>
                )}
              </div>

              <ImageUploadField
                label={t("imageLabel")}
                value={image}
                onChange={setImage}
                folder="/images/promotions"
              />

              <label className="inline-flex items-center gap-2 font-semibold text-[#0B1528] cursor-pointer">
                <input
                  type="checkbox"
                  checked={active}
                  onChange={(e) => setActive(e.target.checked)}
                />
                {t("activeNowCheck")}
              </label>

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

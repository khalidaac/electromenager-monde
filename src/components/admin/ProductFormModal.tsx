"use client";

import React, { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { ImagePlus, Languages, Loader2, Plus, Save, Trash2, Upload, X } from "lucide-react";
import { useAdmin } from "@/lib/admin/AdminContext";
import { useAdminI18n } from "@/lib/admin/AdminI18nContext";
import type { AdminProduct } from "@/lib/admin/types";
import { slugifyFR } from "@/lib/admin/utils";
import {
  buildWarrantyFieldsForOrigin,
  getDefaultBrandOrigin,
  resolveProductWarranty,
} from "@/data/warranty";
import { localizeCategory } from "@/lib/i18n/localize";
import type {
  BrandOrigin,
  LocalizedEntityContent,
  ProductBadge,
  WarrantyDurationUnit,
  WarrantyType,
} from "@/types/ecommerce";

const LOCAL_PRESET_IMAGES = [
  { label: "Réfrigérateur", src: "https://ik.imagekit.io/vcnui50e1l/images/cat-fridge.png" },
  { label: "Cuisine Hero", src: "https://ik.imagekit.io/vcnui50e1l/images/hero-kitchen.png" },
  { label: "Téléviseur", src: "https://ik.imagekit.io/vcnui50e1l/images/cat-tv.png" },
  { label: "Lave-linge", src: "https://ik.imagekit.io/vcnui50e1l/images/cat-washer.png" },
  { label: "Climatiseur", src: "https://ik.imagekit.io/vcnui50e1l/images/cat-ac.png" },
  { label: "Air Fryer", src: "https://ik.imagekit.io/vcnui50e1l/images/cat-airfryer.png" },
  { label: "Cuisinière", src: "https://ik.imagekit.io/vcnui50e1l/images/cat-cooker.png" },
  { label: "Lave-vaisselle", src: "https://ik.imagekit.io/vcnui50e1l/images/cat-dishwasher.png" },
  { label: "Aspirateur", src: "https://ik.imagekit.io/vcnui50e1l/images/cat-vacuum.png" },
  { label: "Robot culinaire", src: "https://ik.imagekit.io/vcnui50e1l/images/cat-mixer.png" },
  { label: "Micro-ondes", src: "https://ik.imagekit.io/vcnui50e1l/images/cat-microwave.png" },
  { label: "Congélateur", src: "https://ik.imagekit.io/vcnui50e1l/images/cat-freezer.png" },
  { label: "Téléphones", src: "https://ik.imagekit.io/vcnui50e1l/images/cat-phones.png" },
  { label: "iPhone 15 Pro", src: "https://ik.imagekit.io/vcnui50e1l/images/phones/iphone-15-pro.jpg" },
];

interface ProductFormModalProps {
  open: boolean;
  editingProduct: AdminProduct | null;
  onClose: () => void;
}

export function ProductFormModal({
  open,
  editingProduct,
  onClose,
}: ProductFormModalProps) {
  const { categories, brands, createProduct, updateProduct, settings } = useAdmin();
  const { adminLocale } = useAdminI18n();
  const t = useTranslations("Admin.productModal");
  const tCommon = useTranslations("Admin.common");
  const tBadges = useTranslations("Storefront.badges");
  const tUpload = useTranslations("Admin.uploadField");

  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [brandSlug, setBrandSlug] = useState("samsung");
  const [categorySlug, setCategorySlug] = useState("refrigerateurs");
  const [priceDA, setPriceDA] = useState("95000");
  const [originalPriceDA, setOriginalPriceDA] = useState("");
  const [stockQuantity, setStockQuantity] = useState("10");
  const [lowStockThreshold, setLowStockThreshold] = useState("4");
  const [brandOrigin, setBrandOrigin] = useState<BrandOrigin>("local");
  const [warrantyType, setWarrantyType] = useState<WarrantyType>("local_24m");
  const [warrantyDuration, setWarrantyDuration] = useState("24");
  const [warrantyUnit, setWarrantyUnit] = useState<WarrantyDurationUnit>("months");
  const [badge, setBadge] = useState<string>("");
  const [description, setDescription] = useState("");
  const [highlightsText, setHighlightsText] = useState("");
  const [colorsText, setColorsText] = useState("Inox Brossé, Noir Mat");
  const [nameEn, setNameEn] = useState("");
  const [nameAr, setNameAr] = useState("");
  const [descEn, setDescEn] = useState("");
  const [descAr, setDescAr] = useState("");
  const [highlightsEnText, setHighlightsEnText] = useState("");
  const [highlightsArText, setHighlightsArText] = useState("");
  const [gallery, setGallery] = useState<string[]>(["https://ik.imagekit.io/vcnui50e1l/images/cat-fridge.png"]);
  const [customImageUrl, setCustomImageUrl] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (editingProduct) {
      setName(editingProduct.name);
      setSku(editingProduct.sku);
      setBrandSlug(editingProduct.brandSlug);
      setCategorySlug(editingProduct.categorySlug);
      setPriceDA(String(editingProduct.priceDA));
      setOriginalPriceDA(
        editingProduct.originalPriceDA ? String(editingProduct.originalPriceDA) : ""
      );
      setStockQuantity(String(editingProduct.stockQuantity));
      setLowStockThreshold(String(editingProduct.lowStockThreshold));
      const resolvedW = resolveProductWarranty(editingProduct);
      setBrandOrigin(resolvedW.origin);
      setWarrantyType(resolvedW.warrantyType);
      setWarrantyDuration(String(resolvedW.duration));
      setWarrantyUnit(resolvedW.unit);
      setBadge(editingProduct.badge ?? "");
      setDescription(editingProduct.description);
      setHighlightsText(editingProduct.highlights.join("\n"));
      setColorsText(editingProduct.colors.join(", "));
      setNameEn(editingProduct.translations?.en?.name ?? "");
      setNameAr(editingProduct.translations?.ar?.name ?? "");
      setDescEn(editingProduct.translations?.en?.description ?? "");
      setDescAr(editingProduct.translations?.ar?.description ?? "");
      setHighlightsEnText((editingProduct.translations?.en?.highlights ?? []).join("\n"));
      setHighlightsArText((editingProduct.translations?.ar?.highlights ?? []).join("\n"));
      setGallery(
        editingProduct.gallery.length > 0
          ? editingProduct.gallery
          : [editingProduct.image]
      );
    } else {
      setName("");
      setSku(`EM-${String(Date.now()).slice(-5)}`);
      const defaultBrandSlug = brands[0]?.slug ?? "samsung";
      const defaultOrigin = brands[0]?.brandOrigin ?? getDefaultBrandOrigin(defaultBrandSlug);
      const defaultWarranty = buildWarrantyFieldsForOrigin(defaultOrigin);
      const defaultResolved = resolveProductWarranty({
        brandSlug: defaultBrandSlug,
        ...defaultWarranty,
      }, adminLocale);
      setBrandSlug(defaultBrandSlug);
      setCategorySlug(categories[0]?.slug ?? "refrigerateurs");
      setPriceDA("89000");
      setOriginalPriceDA("");
      setStockQuantity("10");
      setLowStockThreshold(String(settings.lowStockDefaultThreshold));
      setBrandOrigin(defaultWarranty.brandOrigin);
      setWarrantyType(defaultWarranty.warrantyType);
      setWarrantyDuration(String(defaultWarranty.warrantyDuration));
      setWarrantyUnit(defaultWarranty.warrantyUnit);
      setBadge("NOUVEAUTÉ");
      setDescription("");
      setHighlightsText(`Neuf & Scellé\n${defaultResolved.badgeLabel}\nLivraison 58 Wilayas`);
      setColorsText("Inox Brossé, Noir Titane");
      setNameEn("");
      setNameAr("");
      setDescEn("");
      setDescAr("");
      setHighlightsEnText("");
      setHighlightsArText("");
      setGallery(["https://ik.imagekit.io/vcnui50e1l/images/cat-fridge.png"]);
    }
  }, [open, editingProduct, brands, categories, settings]);

  if (!open) return null;

  const selectedBrand = brands.find((b) => b.slug === brandSlug);
  const selectedCategory = categories.find((c) => c.slug === categorySlug);

  const handleAddImageUrl = () => {
    const clean = customImageUrl.trim();
    if (!clean) return;
    if (!gallery.includes(clean)) {
      setGallery((prev) => [...prev, clean]);
    }
    setCustomImageUrl("");
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploadError(null);
    setUploadingImage(true);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("folder", "/images/products");

      const res = await fetch("/api/imagekit/upload", {
        method: "POST",
        body: form,
      });
      const data = await res.json();
      if (!res.ok || !data?.url) {
        throw new Error(data?.error || tUpload("uploadFailed"));
      }
      setGallery((prev) => [data.url, ...prev]);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : tUpload("uploadError"));
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Math.max(1000, Number(priceDA) || 0);
    const numericOriginal = originalPriceDA ? Number(originalPriceDA) : undefined;
    const discountPercent =
      numericOriginal && numericOriginal > numericPrice
        ? Math.round(((numericOriginal - numericPrice) / numericOriginal) * 100)
        : undefined;
    const stock = Math.max(0, Math.round(Number(stockQuantity) || 0));
    const threshold = Math.max(1, Math.round(Number(lowStockThreshold) || 4));
    const warrantyFields = buildWarrantyFieldsForOrigin(
      brandOrigin,
      Number(warrantyDuration) || 24
    );
    const resolvedWarrantyText = resolveProductWarranty({
      brandSlug,
      ...warrantyFields,
    }, adminLocale);
    const colors = colorsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const highlights = highlightsText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    const highlightsEn = highlightsEnText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    const highlightsAr = highlightsArText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

    const buildLangEntry = (
      n: string,
      d: string,
      h: string[],
      existing?: LocalizedEntityContent
    ): LocalizedEntityContent | undefined => {
      const next: LocalizedEntityContent = { ...existing };
      if (n.trim()) next.name = n.trim();
      else delete next.name;
      if (d.trim()) next.description = d.trim();
      else delete next.description;
      if (h.length > 0) next.highlights = h;
      else delete next.highlights;
      return Object.keys(next).length > 0 ? next : undefined;
    };

    const enEntry = buildLangEntry(nameEn, descEn, highlightsEn, editingProduct?.translations?.en);
    const arEntry = buildLangEntry(nameAr, descAr, highlightsAr, editingProduct?.translations?.ar);
    const translations =
      enEntry || arEntry
        ? {
            ...(editingProduct?.translations ?? {}),
            ...(enEntry ? { en: enEntry } : {}),
            ...(arEntry ? { ar: arEntry } : {}),
          }
        : undefined;

    const primaryImage = gallery[0] || "https://ik.imagekit.io/vcnui50e1l/images/cat-fridge.png";
    const typedBadge = (badge || undefined) as ProductBadge | undefined;

    const commonPayload = {
      name: name.trim(),
      sku: sku.trim() || `EM-${String(Date.now()).slice(-5)}`,
      brand: selectedBrand?.displayName ?? brandSlug.toUpperCase(),
      brandSlug,
      categorySlug,
      categoryName: selectedCategory?.name ?? categorySlug,
      priceDA: numericPrice,
      originalPriceDA: numericOriginal,
      monthlyPriceDA: Math.round(numericPrice / 12),
      discountPercent,
      badge: typedBadge,
      badgeLabel: typedBadge,
      rating: editingProduct?.rating ?? 4.8,
      reviewCount: editingProduct?.reviewCount ?? 12,
      image: primaryImage,
      gallery,
      inStock: stock > 0,
      stockQuantity: stock,
      lowStockThreshold: threshold,
      brandOrigin: warrantyFields.brandOrigin,
      warrantyType: warrantyFields.warrantyType,
      warrantyDuration: warrantyFields.warrantyDuration,
      warrantyUnit: warrantyFields.warrantyUnit,
      warrantyMonths: warrantyFields.warrantyMonths,
      isPromo: Boolean(discountPercent && discountPercent > 0),
      highlights: highlights.length > 0 ? highlights : [resolvedWarrantyText.badgeLabel],
      colors: colors.length > 0 ? colors : ["Standard"],
      description:
        description.trim() ||
        `${name.trim()} — Produit authentique (${resolvedWarrantyText.ruleLabel}).`,
      translations,
    };

    if (editingProduct) {
      updateProduct(editingProduct.id, commonPayload);
    } else {
      createProduct({
        ...commonPayload,
        slug: slugifyFR(name.trim()),
      });
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div
        className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="relative z-10 flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-lg font-extrabold text-[#0B1528]">
              {editingProduct ? t("editTitle") : t("newTitle")}
            </h2>
            <p className="text-xs text-slate-500">
              {t("subtitle")}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={tCommon("close")}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold text-[#0B1528]">
                {t("nameLabel")} <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t("namePlaceholder")}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-[#0B1528] focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#0B1528]">
                {t("skuLabel")}
              </label>
              <input
                type="text"
                dir="ltr"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 font-mono text-sm text-[#0B1528] focus:border-emerald-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#0B1528]">
                {t("categoryLabel")}
              </label>
              <select
                value={categorySlug}
                onChange={(e) => setCategorySlug(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-[#0B1528] focus:border-emerald-600 focus:outline-none"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {localizeCategory(c, adminLocale).name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#0B1528]">
                {t("brandLabel")}
              </label>
              <select
                value={brandSlug}
                onChange={(e) => {
                  const nextBrand = e.target.value;
                  setBrandSlug(nextBrand);
                  if (!editingProduct) {
                    const matchedBrand = brands.find((b) => b.slug === nextBrand);
                    const nextOrigin =
                      matchedBrand?.brandOrigin ?? getDefaultBrandOrigin(nextBrand);
                    const nextFields = buildWarrantyFieldsForOrigin(nextOrigin);
                    setBrandOrigin(nextFields.brandOrigin);
                    setWarrantyType(nextFields.warrantyType);
                    setWarrantyDuration(String(nextFields.warrantyDuration));
                    setWarrantyUnit(nextFields.warrantyUnit);
                  }
                }}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-[#0B1528] focus:border-emerald-600 focus:outline-none"
              >
                {brands.map((b) => (
                  <option key={b.id} value={b.slug}>
                    {b.displayName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#0B1528]">
                {t("badgeLabel")}
              </label>
              <select
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-[#0B1528] focus:border-emerald-600 focus:outline-none"
              >
                <option value="">{t("badgeNone")}</option>
                <option value="NOUVEAUTÉ">{tBadges("NOUVEAUTÉ")}</option>
                <option value="POPULAIRE">{tBadges("POPULAIRE")}</option>
                <option value="PROMO">{tBadges("PROMO")}</option>
                <option value="MEILLEUR PRIX">{tBadges("MEILLEUR PRIX")}</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#0B1528]">
                {t("priceLabel")}
              </label>
              <input
                type="number"
                dir="ltr"
                required
                min={1000}
                value={priceDA}
                onChange={(e) => setPriceDA(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-bold text-[#0B1528] focus:border-emerald-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#0B1528]">
                {t("oldPriceLabel")}
              </label>
              <input
                type="number"
                dir="ltr"
                min={0}
                value={originalPriceDA}
                onChange={(e) => setOriginalPriceDA(e.target.value)}
                placeholder={t("optionalPlaceholder")}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-[#0B1528] focus:border-emerald-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#0B1528]">
                {t("stockLabel")}
              </label>
              <input
                type="number"
                dir="ltr"
                required
                min={0}
                value={stockQuantity}
                onChange={(e) => setStockQuantity(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-bold text-[#0B1528] focus:border-emerald-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#0B1528]">
                {t("alertThresholdLabel")}
              </label>
              <input
                type="number"
                dir="ltr"
                min={1}
                value={lowStockThreshold}
                onChange={(e) => setLowStockThreshold(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-[#0B1528] focus:border-emerald-600 focus:outline-none"
              />
            </div>
          </div>

          {/* Origine, Type & Durée de garantie */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#0B1528]">
                  {t("brandOriginLabel")}
                </label>
                <select
                  value={brandOrigin}
                  onChange={(e) => {
                    const nextOrigin = e.target.value as BrandOrigin;
                    const nextFields = buildWarrantyFieldsForOrigin(nextOrigin);
                    setBrandOrigin(nextFields.brandOrigin);
                    setWarrantyType(nextFields.warrantyType);
                    setWarrantyDuration(String(nextFields.warrantyDuration));
                    setWarrantyUnit(nextFields.warrantyUnit);
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-[#0B1528] focus:border-emerald-600 focus:outline-none"
                >
                  <option value="local">{t("originLocalOption")}</option>
                  <option value="imported">{t("originImportedOption")}</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#0B1528]">
                  {t("warrantyTypeLabel")}
                </label>
                <select
                  value={warrantyType}
                  onChange={(e) => {
                    const nextType = e.target.value as WarrantyType;
                    const nextOrigin: BrandOrigin =
                      nextType === "local_24m" ? "local" : "imported";
                    const nextFields = buildWarrantyFieldsForOrigin(nextOrigin);
                    setBrandOrigin(nextFields.brandOrigin);
                    setWarrantyType(nextFields.warrantyType);
                    setWarrantyDuration(String(nextFields.warrantyDuration));
                    setWarrantyUnit(nextFields.warrantyUnit);
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-[#0B1528] focus:border-emerald-600 focus:outline-none"
                >
                  <option value="local_24m">{t("warrantyTypeLocal24m")}</option>
                  <option value="imported_24h">{t("warrantyTypeImported24h")}</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#0B1528]">
                  {t("warrantyDurationLabel")} (
                  {warrantyUnit === "months" ? t("unitMonths") : t("unitHours")})
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    dir="ltr"
                    min={1}
                    max={warrantyUnit === "months" ? 120 : 168}
                    value={warrantyDuration}
                    onChange={(e) => setWarrantyDuration(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-bold text-[#0B1528] focus:border-emerald-600 focus:outline-none"
                  />
                  <span className="shrink-0 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-bold text-slate-600">
                    {warrantyUnit === "months" ? t("unitMonths") : t("unitHours")}
                  </span>
                </div>
              </div>
            </div>

            <p
              className={`rounded-xl border px-3 py-2 text-[11px] font-semibold ${
                brandOrigin === "local"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-amber-200 bg-amber-50 text-amber-800"
              }`}
            >
              {brandOrigin === "local"
                ? t("warrantyHelperLocal", { duration: Number(warrantyDuration) || 24 })
                : t("warrantyHelperImported", { duration: Number(warrantyDuration) || 24 })}
            </p>
          </div>

          {/* Couleurs & Caractéristiques */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#0B1528]">
                {t("colorsLabel")}
              </label>
              <input
                type="text"
                value={colorsText}
                onChange={(e) => setColorsText(e.target.value)}
                placeholder={t("colorsPlaceholder")}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-[#0B1528] focus:border-emerald-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#0B1528]">
                {t("highlightsLabel")}
              </label>
              <textarea
                rows={3}
                value={highlightsText}
                onChange={(e) => setHighlightsText(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-[#0B1528] focus:border-emerald-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#0B1528]">
              {t("descLabel")}
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t("descPlaceholder")}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-[#0B1528] focus:border-emerald-600 focus:outline-none"
            />
          </div>

          {/* Traductions optionnelles EN / AR */}
          <details className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
            <summary className="flex cursor-pointer items-center gap-2 text-xs font-extrabold text-[#0B1528]">
              <Languages className="h-4 w-4 text-emerald-600" />
              <span>{t("translationsHeading")}</span>
            </summary>
            <p className="mt-1.5 text-[11px] text-slate-500">
              {tCommon("fallbackHint")}
            </p>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-700">
                  {tCommon("nameEn")}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={nameEn}
                  onChange={(e) => setNameEn(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-[#0B1528] focus:border-emerald-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-700">
                  {tCommon("nameAr")}
                </label>
                <input
                  type="text"
                  dir="rtl"
                  value={nameAr}
                  onChange={(e) => setNameAr(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-[#0B1528] focus:border-emerald-600 focus:outline-none"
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
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-[#0B1528] focus:border-emerald-600 focus:outline-none"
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
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-[#0B1528] focus:border-emerald-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-700">
                  {tCommon("highlightsEn")}
                </label>
                <textarea
                  rows={2}
                  dir="ltr"
                  value={highlightsEnText}
                  onChange={(e) => setHighlightsEnText(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-[#0B1528] focus:border-emerald-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-700">
                  {tCommon("highlightsAr")}
                </label>
                <textarea
                  rows={2}
                  dir="rtl"
                  value={highlightsArText}
                  onChange={(e) => setHighlightsArText(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-[#0B1528] focus:border-emerald-600 focus:outline-none"
                />
              </div>
            </div>
          </details>

          {/* Gestion des images */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-extrabold text-[#0B1528]">
                <ImagePlus className="h-4 w-4 text-emerald-600" />
                {t("imagesTitle")}
              </div>
              <label className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-600 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100 cursor-pointer">
                {uploadingImage ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-600" />
                    <span>{t("uploading")}</span>
                  </>
                ) : (
                  <>
                    <Upload className="h-3.5 w-3.5 text-emerald-600" />
                    <span>{t("uploadBtn")}</span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingImage}
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
            {uploadError && (
              <p className="text-[11px] font-semibold text-rose-600">{uploadError}</p>
            )}

            <div className="flex flex-wrap gap-2.5">
              {gallery.map((img, idx) => (
                <div
                  key={`${img.slice(0, 40)}-${idx}`}
                  className="relative h-20 w-24 overflow-hidden rounded-xl border border-slate-200 bg-white"
                >
                  <img src={img} alt="" className="h-full w-full object-cover" />
                  {idx === 0 && (
                    <span className="absolute start-1 top-1 rounded bg-[#0B1528]/85 px-1.5 py-0.5 text-[9px] font-bold text-white">
                      {t("primaryBadge")}
                    </span>
                  )}
                  {gallery.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setGallery((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="absolute end-1 top-1 rounded-full bg-rose-600 p-1 text-white hover:bg-rose-700 cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                dir="ltr"
                value={customImageUrl}
                onChange={(e) => setCustomImageUrl(e.target.value)}
                placeholder={t("imageUrlPlaceholder")}
                className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-[#0B1528] focus:border-emerald-600 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddImageUrl}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0B1528] px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                {t("addUrlBtn")}
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {LOCAL_PRESET_IMAGES.map((preset) => (
                <button
                  key={preset.src}
                  type="button"
                  onClick={() => {
                    if (!gallery.includes(preset.src)) {
                      setGallery((prev) => [preset.src, ...prev]);
                    }
                  }}
                  className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-600 hover:border-emerald-400 hover:text-emerald-700 cursor-pointer"
                >
                  + {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              {tCommon("cancel")}
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-700 cursor-pointer"
            >
              <Save className="h-4 w-4" />
              {editingProduct ? t("saveChanges") : t("createProduct")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

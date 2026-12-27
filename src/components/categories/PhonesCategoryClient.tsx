"use client";

import React, { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  ArrowRight,
  CreditCard,
  MessageCircle,
  PackageCheck,
  Phone,
  RotateCcw,
  Search,
  ShieldCheck,
  Smartphone,
  X,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { PHONE_BRANDS, type PhoneBrandCard } from "@/data/phoneBrands";
import { ProductCard } from "@/components/home/ProductCard";
import { useCatalog } from "@/context/CatalogContext";

function PhoneBrandBadge({ type }: { type: PhoneBrandCard["logoType"] }) {
  switch (type) {
    case "apple":
      return (
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-[#0B1528]">
          <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
            <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
          </svg>
        </div>
      );
    case "samsung":
      return (
        <div className="flex h-10 px-2.5 items-center justify-center rounded-xl bg-blue-50 text-blue-700 font-extrabold text-[11px] tracking-wider">
          SAMSUNG
        </div>
      );
    case "xiaomi":
      return (
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500 text-white font-extrabold text-xs">
          mi
        </div>
      );
    case "redmi":
      return (
        <div className="flex h-10 px-2.5 items-center justify-center rounded-xl bg-rose-50 text-rose-600 font-extrabold text-xs">
          Redmi
        </div>
      );
    case "oppo":
      return (
        <div className="flex h-10 px-2.5 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 font-extrabold text-xs tracking-wide">
          OPPO
        </div>
      );
    case "realme":
      return (
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400 text-[#0B1528] font-extrabold text-sm">
          r
        </div>
      );
    case "honor":
      return (
        <div className="flex h-10 px-2.5 items-center justify-center rounded-xl bg-slate-100 text-[#0B1528] font-extrabold text-[11px] tracking-widest">
          HONOR
        </div>
      );
    case "huawei":
      return (
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
          <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
            <path d="M12 2c-.7 2.2-1.1 4.1-.4 5.9.5 1.3 1.4 2.3 2.4 3.2-.2-2-.9-3.9-2-9.1zm-5.6 2.1c.6 2.3 1.5 4.2 3 5.5 1 .9 2.2 1.5 3.6 1.8-1-1.9-2.8-4.5-6.6-7.3zm11.2 0c-3.8 2.8-5.6 5.4-6.6 7.3 1.4-.3 2.6-.9 3.6-1.8 1.5-1.3 2.4-3.2 3-5.5zM3 9.7c1.6 1.9 3.3 3.1 5.3 3.7 1.3.4 2.7.4 4.1.2-1.6-1.4-4.6-2.9-9.4-3.9zm18 0c-4.8 1-7.8 2.5-9.4 3.9 1.4.2 2.8.2 4.1-.2 2-.6 3.7-1.8 5.3-3.7zM5.6 16.2c2.1.6 4.1.5 5.9-.2 1.1-.4 2.1-1.1 2.9-2-1.9.1-4.9.8-8.8 2.2zm12.8 0c-3.9-1.4-6.9-2.1-8.8-2.2.8.9 1.8 1.6 2.9 2 1.8.7 3.8.8 5.9.2z" />
          </svg>
        </div>
      );
  }
}

export function PhonesCategoryClient() {
  const t = useTranslations("CategoryPages");
  const tCommon = useTranslations("Common");
  const locale = useLocale() as AppLocale;
  const { products } = useCatalog();
  const [query, setQuery] = useState("");
  const [selectedBrandSlug, setSelectedBrandSlug] = useState<string | null>(null);

  const livePhoneProducts = useMemo(
    () =>
      products.filter(
        (p) =>
          p.categorySlug === "telephones" ||
          p.categorySlug === "smartphones" ||
          p.categorySlug.includes("teleph")
      ),
    [products]
  );

  const livePhoneBrands = useMemo(() => {
    const slugs = new Set(livePhoneProducts.map((p) => p.brandSlug));
    return PHONE_BRANDS.filter((b) => slugs.has(b.slug));
  }, [livePhoneProducts]);

  const visibleBrands = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return livePhoneBrands;
    return livePhoneBrands.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.tagline.toLowerCase().includes(q) ||
        b.flagshipModels.toLowerCase().includes(q)
    );
  }, [query, livePhoneBrands]);

  const selectedBrand = useMemo(
    () => livePhoneBrands.find((b) => b.slug === selectedBrandSlug) || null,
    [selectedBrandSlug, livePhoneBrands]
  );

  const selectedProducts = useMemo(() => {
    if (!selectedBrandSlug) return [];
    return livePhoneProducts.filter((p) => p.brandSlug === selectedBrandSlug);
  }, [selectedBrandSlug, livePhoneProducts]);

  const handleSelectBrand = (slug: string) => {
    setSelectedBrandSlug(slug);
    setTimeout(() => {
      document
        .getElementById("telephones-selection")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };

  return (
    <div className="bg-[#F8FAFC]">
      {/* 1. En-tête centré + barre de recherche */}
      <section className="mx-auto max-w-7xl px-4 pt-12 pb-8 text-center sm:px-6 lg:px-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-[#0B1528] sm:text-4xl">
          {t("phonesTitle")}
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-500">
          {t("phonesSubtitle")}
        </p>

        <div className="mx-auto mt-6 max-w-md">
          <div className="relative">
            <Search className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-600" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("phonesByBrand")}
              aria-label={t("phonesByBrand")}
              className="w-full rounded-xl border border-slate-200 bg-white py-3 ps-11 pe-9 text-sm text-slate-800 shadow-2xs placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/15"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label={tCommon("clearFilter")}
                className="absolute end-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 2. Grille 4x2 des 8 marques Smartphones */}
      <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8">
        {visibleBrands.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {visibleBrands.map((brand) => {
              const isSelected = selectedBrandSlug === brand.slug;
              return (
                <article
                  key={brand.id}
                  className={`flex flex-col justify-between rounded-2xl border bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${isSelected
                    ? "border-emerald-600 ring-2 ring-emerald-500/20 shadow-sm"
                    : "border-slate-200/90 hover:border-emerald-500/40"
                    }`}
                >
                  <div>
                    {/* Top row: logo + optionnel point vert */}
                    <div className="flex items-start justify-between gap-2">
                      <PhoneBrandBadge type={brand.logoType} />
                      {brand.hasStatusDot && (
                        <span
                          aria-hidden="true"
                          className="inline-flex h-5 w-7 items-center justify-center rounded-md bg-emerald-50 border border-emerald-200"
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                        </span>
                      )}
                    </div>

                    <h2 className="mt-4 text-lg font-extrabold text-[#0B1528]">
                      {brand.name}
                    </h2>
                    <p className="mt-0.5 text-[11px] font-semibold text-emerald-600">
                      {brand.tagline}
                    </p>
                    <p className="mt-2.5 line-clamp-3 text-xs leading-relaxed text-slate-500">
                      {brand.description}
                    </p>
                  </div>

                  <div className="mt-4 space-y-3">
                    <div className="rounded-xl border border-slate-100 bg-[#F8FAFC] px-3 py-2.5">
                      <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-400">
                        MODÈLES PHARES :
                      </span>
                      <p className="mt-0.5 text-[11px] font-semibold leading-snug text-[#0B1528]">
                        {brand.flagshipModels}
                      </p>
                    </div>

                    <Link
                      href={`/categories/telephones/${brand.slug}`}
                      className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white transition-colors hover:bg-emerald-700"
                    >
                      <span>{t("seeAllProducts")}</span>
                      <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                    </Link>

                    <p className="text-center text-[10px] font-medium text-slate-400">
                      {brand.footerLabel}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <p className="text-sm font-bold text-slate-800">{t("emptyFilter")}</p>
            <button
              type="button"
              onClick={() => setQuery("")}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {tCommon("clearFilter")}
            </button>
          </div>
        )}
      </section>

      {selectedBrand && (
        <section
          id="telephones-selection"
          className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8"
        >
          <div className="rounded-3xl border border-emerald-200 bg-white p-6 shadow-xs sm:p-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="mt-0.5 text-xl font-extrabold text-[#0B1528]">
                  {selectedBrand.name} ({selectedProducts.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBrandSlug(null)}
                className="inline-flex items-center gap-1.5 self-start rounded-xl border border-slate-300 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer sm:self-auto"
              >
                <X className="h-3.5 w-3.5" />
                {tCommon("close")}
              </button>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {selectedProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <PackageCheck className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-base font-extrabold text-[#0B1528]">
              {locale === "ar"
                ? "أصلية ومختومة 100%"
                : locale === "en"
                  ? "100% Brand New Sealed"
                  : "100% Neufs Scellés"}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              {locale === "ar"
                ? "علب أصلية مختومة من المصنع مع إمكانية الفحص قبل الدفع."
                : locale === "en"
                  ? "Factory-sealed boxes with physical inspection permitted upon delivery before payment."
                  : "Boîtes d'origine scellées d'usine avec vérification physique devant le livreur avant paiement."}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <CreditCard className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-base font-extrabold text-[#0B1528]">
              {locale === "ar"
                ? "3 صيغ دفع مرنة"
                : locale === "en"
                  ? "3 Flexible Formulas"
                  : "3 Formules Souples"}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              {locale === "ar"
                ? "الدفع نقداً عند الاستلام، تسبيق حر، أو تقسيط 3 أشهر بدون فوائد."
                : locale === "en"
                  ? "Cash on delivery, flexible advance, or 3-month 0% interest installments."
                  : "Paiement comptant, avance libre ou facilité sur 3 mois sans intérêt."}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-base font-extrabold text-[#0B1528]">
              {locale === "ar"
                ? "ضمان 24 شهراً / تشغيل 24 ساعة"
                : locale === "en"
                  ? "24m Local / 24h Test Warranty"
                  : "Garantie 24 mois / Marche 24h"}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              {locale === "ar"
                ? "ضمان العلامات المحلية: 24 شهراً • العلامات المستوردة: ضمان التشغيل لمدة 24 ساعة."
                : locale === "en"
                  ? "Local brands warranty: 24 months • Imported brands: 24-hour testing warranty."
                  : "Garantie des marques locales : 24 mois • Marques importées : garantie de marche de 24 heures."}
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 rounded-2xl bg-[#0B1528] p-7 text-white shadow-xl sm:p-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl space-y-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] font-semibold text-slate-200">
              <Smartphone className="h-3 w-3 text-emerald-400" />
              {tCommon("wilayas58")}
            </span>
            <h2 className="text-xl font-extrabold tracking-tight sm:text-2xl">
              {t("phonesTitle")}
            </h2>
            <p className="text-xs leading-relaxed text-slate-300 sm:text-sm">
              {t("phonesSubtitle")}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href="tel:+213793722648"
              className="inline-flex items-center gap-2.5 rounded-xl border border-emerald-500/40 bg-emerald-700/80 px-4 py-2.5 text-start transition-colors hover:bg-emerald-700"
            >
              <Phone className="h-4 w-4 text-emerald-300" />
              <div className="leading-tight">
                <span dir="ltr" className="block text-sm font-extrabold text-white">
                  0793 72 26 48
                </span>
              </div>
            </a>

            <a
              href="https://wa.me/213793722648"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-start text-[#0B1528] transition-colors hover:bg-emerald-400"
            >
              <MessageCircle className="h-4 w-4 text-[#0B1528]" />
              <span className="text-sm font-extrabold">WhatsApp</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

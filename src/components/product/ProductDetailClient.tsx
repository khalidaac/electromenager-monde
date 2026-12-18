"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  ArrowRight,
  Banknote,
  Box,
  Check,
  CheckCircle2,
  Clock,
  Cpu,
  Layers,
  Minus,
  Phone,
  Plus,
  Ruler,
  Search,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Star,
  ThermometerSun,
  Truck,
  Zap,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import {
  getProductColorOptions,
  type ProductDetailData,
  type ProductSpecCard,
} from "@/data/productDetails";
import { formatLocalizedPriceDA, localizeProduct } from "@/lib/i18n/localize";
import { useStore } from "@/context/StoreContext";
import { useCatalog } from "@/context/CatalogContext";
import { useCustomerAuth } from "@/context/CustomerAuthContext";
import { WarrantyBadge } from "@/components/ui/WarrantyBadge";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { resolveProductWarranty } from "@/data/warranty";
import { buildProductWhatsAppUrl } from "@/lib/whatsapp";

function SpecIcon({ iconKey }: { iconKey: ProductSpecCard["iconKey"] }) {
  switch (iconKey) {
    case "volume":
      return <Box className="h-4 w-4" />;
    case "motor":
      return <Cpu className="h-4 w-4" />;
    case "perf":
      return <Zap className="h-4 w-4" />;
    case "size":
      return <Ruler className="h-4 w-4" />;
    case "design":
      return <Layers className="h-4 w-4" />;
    case "climate":
      return <ThermometerSun className="h-4 w-4" />;
  }
}

export function ProductDetailClient({ data: initialData }: { data: ProductDetailData }) {
  const t = useTranslations("ProductDetail");
  const tCommon = useTranslations("Common");
  const tCart = useTranslations("Cart");
  const locale = useLocale() as AppLocale;
  const { addToCart } = useStore();
  const { getLiveProductBySlug } = useCatalog();
  const { session, profile } = useCustomerAuth();

  const liveProduct = getLiveProductBySlug(initialData.slug);
  const data = useMemo<ProductDetailData>(() => {
    if (!liveProduct) return initialData;
    const livePrice = liveProduct.priceDA;
    const perMonth = Math.round(livePrice / 3);
    const lastMonth = Math.max(0, livePrice - perMonth * 2);
    return {
      ...initialData,
      name: liveProduct.name || initialData.name,
      cashPriceDA: livePrice,
      installmentMonths: [perMonth, perMonth, lastMonth],
      description: liveProduct.description || initialData.description,
      storeProduct: {
        ...initialData.storeProduct,
        name: liveProduct.name || initialData.storeProduct.name,
        priceDA: livePrice,
        originalPriceDA: liveProduct.originalPriceDA ?? initialData.storeProduct.originalPriceDA,
        monthlyPriceDA: liveProduct.monthlyPriceDA || perMonth,
        inStock: liveProduct.inStock && liveProduct.stockQuantity > 0,
        warrantyMonths: liveProduct.warrantyMonths ?? initialData.storeProduct.warrantyMonths,
        translations: liveProduct.translations ?? initialData.storeProduct.translations,
      },
    };
  }, [initialData, liveProduct]);

  const localizedStoreProduct = localizeProduct(data.storeProduct, locale);
  const colorOptions = getProductColorOptions(data.categorySlug, data.name);

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedColor, setSelectedColor] = useState(colorOptions[0]?.name ?? "Inox / Noir");
  const [selectedFormula, setSelectedFormula] = useState<1 | 2 | 3>(1);
  const [quantity, setQuantity] = useState(1);
  const [activeSpecTab, setActiveSpecTab] = useState<"specs" | "dimensions" | "reviews">(
    "specs"
  );
  const [copiedLink, setCopiedLink] = useState(false);
  const [liveReviews, setLiveReviews] = useState<
    Array<{
      id: string;
      author_name: string;
      rating: number;
      comment: string;
      verified_purchase: boolean;
      created_at: string;
    }>
  >([]);
  const [reviewAuthor, setReviewAuthor] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewFeedback, setReviewFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (profile?.fullName && !reviewAuthor) {
      setReviewAuthor(profile.fullName);
    }
  }, [profile?.fullName, reviewAuthor]);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const res = await fetch(`/api/products/${encodeURIComponent(data.slug)}/reviews`, {
          cache: "no-store",
        });
        if (!res.ok) return;
        const json = (await res.json()) as {
          ok?: boolean;
          reviews?: typeof liveReviews;
        };
        if (active && json.ok && Array.isArray(json.reviews)) {
          setLiveReviews(json.reviews);
        }
      } catch {
        // Fallback silencieux si la table avis n'est pas encore déployée
      }
    })();
    return () => {
      active = false;
    };
  }, [data.slug]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewFeedback(null);
    setReviewSubmitting(true);
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (session?.access_token) {
        headers.Authorization = `Bearer ${session.access_token}`;
      }
      const res = await fetch(`/api/products/${encodeURIComponent(data.slug)}/reviews`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          authorName: reviewAuthor,
          rating: reviewRating,
          comment: reviewComment,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        review?: (typeof liveReviews)[number];
        error?: string;
      };
      if (json.ok && json.review) {
        setLiveReviews((prev) => [json.review!, ...prev]);
        setReviewComment("");
        setReviewFeedback("Merci ! Votre avis a bien été enregistré.");
      } else {
        setReviewFeedback(json.error || "Impossible d'enregistrer l'avis pour le moment.");
      }
    } catch {
      setReviewFeedback("Erreur réseau lors de l'envoi de l'avis.");
    } finally {
      setReviewSubmitting(false);
    }
  };

  const activeImage = data.gallery[selectedImageIdx] || data.gallery[0];

  const handleShare = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const totalPriceLabel = formatLocalizedPriceDA(data.cashPriceDA * quantity, locale);
  const warrantyInfo = resolveProductWarranty(data.storeProduct, locale);
  const primaryCtaLabel =
    selectedFormula === 1
      ? `${t("buyNowCash")} (${totalPriceLabel})`
      : selectedFormula === 2
        ? `${t("buyAdvance")} (${totalPriceLabel})`
        : `${t("buyFacilite")} (${totalPriceLabel})`;

  return (
    <div className="bg-[#F8FAFC] pb-20 lg:pb-0">
      {/* 1. Section principale Produit (2 colonnes) */}
      <section className="mx-auto max-w-6xl px-4 pt-5 pb-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Colonne Gauche : Visuel + Miniatures + Description */}
          <div className="lg:col-span-5 space-y-3.5">
            <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-2xs">
              {/* Badges empilés haut gauche */}
              <div className="relative z-10 flex items-start justify-between gap-3">
                <div className="flex flex-col items-start gap-1.5">
                  <span className="rounded-md bg-emerald-600 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white">
                    {data.deliveryBadge}
                  </span>
                  <WarrantyBadge
                    warrantyInput={data.storeProduct}
                    locale={locale}
                    variant="badge"
                    className="px-2.5 py-1 text-[10px]"
                  />
                  <span className="rounded-md bg-blue-50 px-2.5 py-1 text-[10px] font-semibold text-blue-700 border border-blue-100">
                    {data.techBadge}
                  </span>
                </div>

                {/* Bouton Partager */}
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={handleShare}
                    aria-label="Partager le produit"
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-emerald-600 cursor-pointer"
                  >
                    <Share2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Image principale */}
              <div className="group relative mt-2 aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#F4F7FA]">
                <img
                  src={activeImage.src}
                  alt={`${data.name} - ${activeImage.label}`}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
              </div>

              <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
                <span>
                  {copiedLink ? "Lien copié dans le presse-papiers !" : activeImage.label}
                </span>
                <span className="hidden items-center gap-1 sm:inline-flex">
                  <Search className="h-3 w-3" />
                  Survoler pour zoomer
                </span>
              </div>
            </div>

            {/* 4 Miniatures */}
            <div className="grid grid-cols-4 gap-3">
              {data.gallery.map((thumb, idx) => {
                const isActive = idx === selectedImageIdx;
                return (
                  <button
                    key={`${thumb.label}-${idx}`}
                    type="button"
                    onClick={() => setSelectedImageIdx(idx)}
                    className={`overflow-hidden rounded-xl border bg-white p-1.5 text-center transition-all cursor-pointer ${isActive
                      ? "border-2 border-emerald-600 shadow-xs"
                      : "border-slate-200 hover:border-emerald-400"
                      }`}
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#F4F7FA]">
                      <img
                        src={thumb.src}
                        alt={thumb.label}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <span
                      className={`mt-1.5 block truncate text-[10px] font-semibold ${isActive ? "text-emerald-700" : "text-slate-500"
                        }`}
                    >
                      {thumb.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Description produit */}
            <p className="rounded-xl border border-slate-200/70 bg-white p-3.5 text-xs leading-relaxed text-slate-600">
              {data.description}
            </p>
          </div>

          {/* Colonne Droite : Infos + Prix + 3 Formules d'Achat + CTA */}
          <div className="lg:col-span-7 space-y-3.5">
            {/* Marque + Avis */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-md bg-[#0B1528] px-2.5 py-0.5 text-[10px] font-bold text-white">
                {data.brandTag}
              </span>
              <div className="flex items-center gap-1.5 text-xs">
                <div className="flex items-center text-amber-400">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
                <span className="font-bold text-[#0B1528]">{data.rating}/5</span>
                <span className="text-slate-400">
                  ({t("reviewsLabel", { count: data.reviewCount })})
                </span>
              </div>
            </div>

            <div>
              <h1 className="text-xl font-extrabold leading-tight tracking-tight text-[#0B1528] sm:text-2xl">
                {localizedStoreProduct.name}
              </h1>
              <p dir="ltr" className="mt-1 text-[11px] font-medium text-slate-400">
                {data.reference}
              </p>
            </div>

            <div className="flex flex-col gap-2.5 rounded-xl border border-slate-200/90 bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {tCart("total")}
                </span>
                <div className="mt-0.5 flex items-baseline gap-1.5">
                  <span className="ltr-keep text-2xl font-black tracking-tight text-[#0B1528]">
                    {formatLocalizedPriceDA(data.cashPriceDA, locale)}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-1.5 text-[11px] text-slate-600">
                <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>{t("stockAvailable")}</span>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200/90 bg-white p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-[#0B1528]">
                  {t("selectColor")} :
                </span>
                <span className="rounded-md bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                  {selectedColor}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {colorOptions.map((color) => {
                  const isActive = selectedColor === color.name;
                  return (
                    <button
                      key={color.name}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setSelectedColor(color.name)}
                      className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${isActive
                        ? "border-emerald-600 bg-emerald-50/70 text-emerald-800 ring-1 ring-emerald-600/30"
                        : "border-slate-200 bg-slate-50/70 text-slate-700 hover:border-slate-300 hover:bg-white"
                        }`}
                    >
                      <span
                        className="h-4 w-4 shrink-0 rounded-full border border-slate-300 shadow-2xs"
                        style={{ backgroundColor: color.hex }}
                        aria-hidden="true"
                      />
                      <span>{color.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3 Formules d'Achat */}
            <div>
              <div className="mb-3 flex items-center justify-between gap-2">
                <h2 className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#0B1528]">
                  <Banknote className="h-4 w-4 text-emerald-600" />
                  Choisissez votre formule d&apos;achat
                </h2>
                <span className="text-[11px] font-semibold text-emerald-600">
                  Prix TTC en Dinars Algériens
                </span>
              </div>

              <div className="space-y-3">
                {/* Formule 1 : Achat Cash */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedFormula(1)}
                  onKeyDown={(e) => e.key === "Enter" && setSelectedFormula(1)}
                  className={`rounded-2xl border bg-white p-4 transition-all cursor-pointer ${selectedFormula === 1
                    ? "border-2 border-emerald-600 ring-2 ring-emerald-500/10"
                    : "border-slate-200 hover:border-emerald-400"
                    }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${selectedFormula === 1
                          ? "border-emerald-600 bg-emerald-600 text-white"
                          : "border-slate-300 bg-white"
                          }`}
                      >
                        {selectedFormula === 1 && <Check className="h-3 w-3 stroke-[3]" />}
                      </span>
                      <div>
                        <span className="text-sm font-extrabold text-[#0B1528]">
                          Formule 1 : Achat Cash
                        </span>
                      </div>
                    </div>
                    <div className="text-end shrink-0">
                      <span className="block text-sm font-extrabold text-[#0B1528]" dir="ltr">
                        {formatLocalizedPriceDA(data.cashPriceDA, locale)}
                      </span>
                      <span className="block text-[10px] text-slate-400">Au comptant</span>
                    </div>
                  </div>

                  <p className="mt-2.5 text-xs text-slate-600">
                    La formule la plus simple au meilleur prix net.
                  </p>

                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <div className="rounded-xl bg-slate-50 border border-slate-100 p-2.5">
                      <span className="flex items-center gap-1.5 text-[11px] font-bold text-[#0B1528]">
                        <Truck className="h-3.5 w-3.5 text-emerald-600" />
                        Option 1 : À la livraison
                      </span>
                      <p className="mt-0.5 text-[10px] text-slate-500">
                        Réglez en espèces à la réception après vérification physique.
                      </p>
                    </div>
                    <div className="rounded-xl bg-slate-50 border border-slate-100 p-2.5">
                      <span className="flex items-center gap-1.5 text-[11px] font-bold text-[#0B1528]">
                        <Banknote className="h-3.5 w-3.5 text-emerald-600" />
                        Option 2 : BaridiMob, Edahabia, Visa / PayPal
                      </span>
                      <p className="mt-0.5 text-[10px] text-slate-500">
                        Payez par BaridiMob ou Edahabia (DA), ou depuis l&apos;étranger par Visa /
                        PayPal (en €).
                      </p>
                    </div>
                  </div>
                </div>

                {/* Formule 2 : Achat avec Avance */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedFormula(2)}
                  onKeyDown={(e) => e.key === "Enter" && setSelectedFormula(2)}
                  className={`rounded-2xl border bg-white p-4 transition-all cursor-pointer ${selectedFormula === 2
                    ? "border-2 border-emerald-600 ring-2 ring-emerald-500/10"
                    : "border-slate-200 hover:border-emerald-400"
                    }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${selectedFormula === 2
                          ? "border-emerald-600 bg-emerald-600 text-white"
                          : "border-slate-300 bg-white"
                          }`}
                      >
                        {selectedFormula === 2 && <Check className="h-3 w-3 stroke-[3]" />}
                      </span>
                      <div>
                        <span className="text-sm font-extrabold text-[#0B1528]">
                          Formule 2 : Achat avec Avance
                        </span>
                      </div>
                    </div>
                    <div className="text-end shrink-0">
                      <span className="block text-sm font-extrabold text-[#0B1528]" dir="ltr">
                        {formatLocalizedPriceDA(data.cashPriceDA, locale)}
                      </span>
                      <span className="block text-[10px] text-slate-400">
                        Prix total garanti
                      </span>
                    </div>
                  </div>

                  <p className="mt-2.5 text-xs text-slate-600 leading-relaxed">
                    Donnez l&apos;avance initiale de votre choix (aucun montant imposé au début)
                    pour réserver votre appareil. L&apos;essentiel est de finir de payer le reste
                    en <strong>3 mois maximum</strong> (0% de majoration).
                  </p>

                  <div className="mt-3 grid grid-cols-1 gap-2 rounded-xl bg-slate-50 border border-slate-100 p-3 text-xs sm:grid-cols-2">
                    <div>
                      <span className="block text-[10px] text-slate-500">
                        Avance initiale :
                      </span>
                      <span className="font-extrabold text-emerald-700">
                        Montant libre (au choix)
                      </span>
                    </div>
                    <div className="sm:text-right">
                      <span className="block text-[10px] text-slate-500">
                        Délai pour solder le produit :
                      </span>
                      <span className="font-extrabold text-[#0B1528]">
                        3 mois (90 jours max)
                      </span>
                    </div>
                  </div>
                </div>

                {/* Formule 3 : Facilité sur 3 mois */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedFormula(3)}
                  onKeyDown={(e) => e.key === "Enter" && setSelectedFormula(3)}
                  className={`rounded-2xl border bg-white p-4 transition-all cursor-pointer ${selectedFormula === 3
                    ? "border-2 border-emerald-600 ring-2 ring-emerald-500/10"
                    : "border-slate-200 hover:border-emerald-400"
                    }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${selectedFormula === 3
                          ? "border-emerald-600 bg-emerald-600 text-white"
                          : "border-slate-300 bg-white"
                          }`}
                      >
                        {selectedFormula === 3 && <Check className="h-3 w-3 stroke-[3]" />}
                      </span>
                      <div>
                        <span className="text-sm font-extrabold text-[#0B1528]">
                          Formule 3 : Facilité sur 3 mois
                        </span>
                        <span className="mt-1 inline-block rounded bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                          SANS INTÉRÊT • PRIX IDENTIQUE • SANS MAJORATION
                        </span>
                      </div>
                    </div>
                    <div className="text-end shrink-0">
                      <span className="block text-sm font-extrabold text-[#0B1528]" dir="ltr">
                        {formatLocalizedPriceDA(data.cashPriceDA, locale)}
                      </span>
                      <span className="block text-[10px] text-slate-400">
                        Étalement sur 3 mois
                      </span>
                    </div>
                  </div>

                  <p className="mt-2.5 text-xs text-slate-600 leading-relaxed">
                    Payez à votre rythme sur une durée maximale de 3 mois. Versement initial et
                    mensualités fixés dès la confirmation (carte nationale + justificatif de
                    domicile, sans dossier bancaire).
                  </p>

                  <div className="mt-3 grid grid-cols-3 gap-1.5 rounded-xl bg-slate-50 border border-slate-100 p-2 text-center sm:gap-2 sm:p-2.5">
                    <div className="rounded-lg bg-white p-1.5 border border-slate-100 sm:p-2">
                      <span className="block text-[9px] text-slate-400">1er vers.</span>
                      <span className="text-[11px] font-extrabold text-[#0B1528] sm:text-xs" dir="ltr">
                        {formatLocalizedPriceDA(data.installmentMonths[0], locale)}
                      </span>
                    </div>
                    <div className="rounded-lg bg-white p-1.5 border border-slate-100 sm:p-2">
                      <span className="block text-[9px] text-slate-400">2e (30j)</span>
                      <span className="text-[11px] font-extrabold text-emerald-700 sm:text-xs" dir="ltr">
                        {formatLocalizedPriceDA(data.installmentMonths[1], locale)}
                      </span>
                    </div>
                    <div className="rounded-lg bg-white p-1.5 border border-slate-100 sm:p-2">
                      <span className="block text-[9px] text-slate-400">3e (60j)</span>
                      <span className="text-[11px] font-extrabold text-[#0B1528] sm:text-xs" dir="ltr">
                        {formatLocalizedPriceDA(data.installmentMonths[2], locale)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Quantité + Boutons d'action */}
            <div className="space-y-2.5 pt-1">
              <div className="flex items-center gap-3">
                <div className="inline-flex h-11 items-center rounded-xl border border-slate-200 bg-white px-1">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Diminuer la quantité"
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="min-w-8 text-center text-sm font-extrabold text-[#0B1528]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    aria-label="Augmenter la quantité"
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    addToCart(data.storeProduct, quantity, selectedFormula, selectedColor)
                  }
                  className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-xs font-bold text-white shadow-sm transition-colors hover:bg-emerald-700 cursor-pointer sm:text-sm"
                >
                  <ShoppingBag className="h-4 w-4 shrink-0" />
                  <span className="truncate">{primaryCtaLabel}</span>
                </button>
              </div>

              <div className="space-y-2">
                <a
                  href="tel:+213793722648"
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#0B1528] px-4 text-xs font-bold text-white transition-colors hover:bg-slate-800 sm:text-sm"
                >
                  <Phone className="h-4 w-4 text-emerald-400" />
                  <span>Commander par Tél : 0793 72 26 48</span>
                </a>
                <a
                  href={buildProductWhatsAppUrl(localizedStoreProduct.name, locale)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-[#25D366]/45 bg-[#25D366]/[0.08] px-4 py-2.5 text-center text-xs font-bold text-[#0B1528] transition-colors hover:border-[#25D366] hover:bg-[#25D366]/15 sm:text-sm"
                >
                  <WhatsAppIcon className="h-5 w-5 shrink-0 text-[#25D366]" />
                  <span>{t("productWhatsappQuestion")}</span>
                </a>
              </div>

              {/* 3 mini-badges réassurance */}
              <div className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-3">
                <div className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-[11px] font-semibold text-slate-600 sm:px-2.5 sm:text-[10px]">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span>Déballage &amp; vérification avant paiement</span>
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-[11px] font-semibold text-slate-600 sm:px-2.5 sm:text-[10px]">
                  {warrantyInfo.isLocal ? (
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  ) : (
                    <Clock className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                  )}
                  <span>{warrantyInfo.ruleLabel}</span>
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-[11px] font-semibold text-slate-600 sm:px-2.5 sm:text-[10px]">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span>Aucune majoration ni frais caché</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Caractéristiques techniques détaillées */}
      <section className="border-t border-slate-200/70 bg-white py-8">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-600">
                FICHE TECHNIQUE DÉTAILLÉE
              </span>
              <h2 className="mt-0.5 text-xl font-extrabold tracking-tight text-[#0B1528]">
                Caractéristiques du {data.name.split(" ").slice(0, 5).join(" ")}
              </h2>
            </div>

            <div className="flex w-full overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 p-1 sm:inline-flex sm:w-auto">
              <button
                type="button"
                onClick={() => setActiveSpecTab("specs")}
                className={`shrink-0 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-bold transition-colors cursor-pointer sm:px-3.5 ${
                  activeSpecTab === "specs"
                    ? "bg-[#0B1528] text-white"
                    : "text-slate-600 hover:text-[#0B1528]"
                }`}
              >
                {t("tabSpecs")}
              </button>
              <button
                type="button"
                onClick={() => setActiveSpecTab("dimensions")}
                className={`shrink-0 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-bold transition-colors cursor-pointer sm:px-3.5 ${
                  activeSpecTab === "dimensions"
                    ? "bg-[#0B1528] text-white"
                    : "text-slate-600 hover:text-[#0B1528]"
                }`}
              >
                {t("tabWarranty")}
              </button>
              <button
                type="button"
                onClick={() => setActiveSpecTab("reviews")}
                className={`shrink-0 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-bold transition-colors cursor-pointer sm:px-3.5 ${
                  activeSpecTab === "reviews"
                    ? "bg-[#0B1528] text-white"
                    : "text-slate-600 hover:text-[#0B1528]"
                }`}
              >
                {t("tabReviews")} ({data.reviewCount})
              </button>
            </div>
          </div>

          {activeSpecTab === "specs" && (
            <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {data.specs.map((spec) => (
                <div
                  key={spec.categoryLabel}
                  className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      {spec.categoryLabel}
                    </span>
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                      <SpecIcon iconKey={spec.iconKey} />
                    </span>
                  </div>
                  <h3 className="mt-1.5 text-base font-extrabold text-[#0B1528]">
                    {spec.headline}
                  </h3>
                  <dl className="mt-4 space-y-2 border-t border-slate-200/70 pt-3 text-xs">
                    {spec.rows.map((row) => (
                      <div
                        key={row.label}
                        className="flex items-baseline justify-between gap-2"
                      >
                        <dt className="text-slate-500">{row.label}</dt>
                        <dd
                          className={`text-right font-bold ${row.highlight ? "text-emerald-700" : "text-[#0B1528]"
                            }`}
                        >
                          {row.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </div>
          )}

          {activeSpecTab === "dimensions" && (
            <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div
                className={`rounded-2xl border p-6 space-y-2.5 text-sm ${
                  warrantyInfo.isLocal
                    ? "border-emerald-200 bg-emerald-50/50 text-emerald-950"
                    : "border-amber-200 bg-amber-50/50 text-amber-950"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider opacity-80">
                    {warrantyInfo.originLabel}
                  </span>
                  <WarrantyBadge
                    warrantyInput={data.storeProduct}
                    locale={locale}
                    variant="badge"
                  />
                </div>
                <h3 className="text-base font-extrabold text-[#0B1528]">
                  {warrantyInfo.ruleLabel}
                </h3>
                <p className="text-xs leading-relaxed text-slate-700">
                  {warrantyInfo.explanation}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 space-y-3 text-sm text-slate-700">
                <h3 className="text-base font-extrabold text-[#0B1528]">
                  Guide d&apos;installation &amp; livraison
                </h3>
                <p className="text-xs leading-relaxed text-slate-600">
                  Prévoyez un dégagement de 5 cm à l&apos;arrière et sur les côtés pour assurer
                  une ventilation optimale si l&apos;appareil en nécessite une. La notice et le
                  bon de garantie correspondant à l&apos;origine du produit sont fournis à la
                  réception.
                </p>
              </div>
            </div>
          )}

          {activeSpecTab === "reviews" && (
            <div className="mt-7 space-y-6">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {(liveReviews.length > 0
                  ? liveReviews.map((r) => ({
                      key: r.id,
                      author: r.author_name,
                      rating: r.rating,
                      text: r.comment,
                      verified: r.verified_purchase,
                    }))
                  : [
                      {
                        key: "default-1",
                        author: "Karim B. — Alger",
                        rating: 5,
                        text: "Livré en 24h à Hydra, déballage devant le livreur, appareil scellé et très silencieux.",
                        verified: true,
                      },
                      {
                        key: "default-2",
                        author: "Nadia M. — Oran",
                        rating: 5,
                        text: "Formule avec avance très pratique, aucun frais supplémentaire. Service client sérieux.",
                        verified: true,
                      },
                      {
                        key: "default-3",
                        author: "Sofiane K. — Constantine",
                        rating: 5,
                        text: "Très grande capacité et finition inox magnifique. Je recommande Électroménager Monde.",
                        verified: true,
                      },
                    ]
                ).map((rev) => (
                  <div
                    key={rev.key}
                    className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1 text-amber-400">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star key={i} className="h-3.5 w-3.5 fill-current" />
                        ))}
                      </div>
                      {rev.verified && (
                        <span className="text-[10px] font-bold text-emerald-700">
                          Achat vérifié
                        </span>
                      )}
                    </div>
                    <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                      « {rev.text} »
                    </p>
                    <span className="mt-3 block text-[11px] font-bold text-[#0B1528]">
                      {rev.author}
                    </span>
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleSubmitReview}
                className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3"
              >
                <h3 className="text-sm font-extrabold text-[#0B1528]">
                  Laisser un avis sur cet appareil
                </h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={reviewAuthor}
                    onChange={(e) => setReviewAuthor(e.target.value)}
                    placeholder="Votre nom (ex : Amine B. — Alger)"
                    className="sm:col-span-2 rounded-xl border border-slate-200 px-3 py-2 text-xs text-[#0B1528] focus:border-emerald-600 focus:outline-none"
                  />
                  <select
                    value={reviewRating}
                    onChange={(e) => setReviewRating(Number(e.target.value))}
                    aria-label="Note sur 5"
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-[#0B1528] focus:border-emerald-600 focus:outline-none"
                  >
                    <option value={5}>★★★★★ (5/5)</option>
                    <option value={4}>★★★★☆ (4/5)</option>
                    <option value={3}>★★★☆☆ (3/5)</option>
                    <option value={2}>★★☆☆☆ (2/5)</option>
                    <option value={1}>★☆☆☆☆ (1/5)</option>
                  </select>
                </div>
                <textarea
                  required
                  minLength={5}
                  rows={2}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Partagez votre expérience avec cet appareil..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-[#0B1528] focus:border-emerald-600 focus:outline-none"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  {reviewFeedback ? (
                    <span className="text-xs font-semibold text-emerald-700">
                      {reviewFeedback}
                    </span>
                  ) : (
                    <span />
                  )}
                  <button
                    type="submit"
                    disabled={reviewSubmitting}
                    className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
                  >
                    {reviewSubmitting ? "Envoi..." : "Publier mon avis"}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </section>

      {/* 3. Produits similaires */}
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-600">
              {t("similarProducts")}
            </span>
            <h2 className="mt-0.5 text-xl font-extrabold tracking-tight text-[#0B1528]">
              {t("similarProducts")}
            </h2>
          </div>

          <Link
            href={`/categories/${data.categorySlug}`}
            className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 hover:underline self-start sm:self-auto"
          >
            <span>{tCommon("seeAll")}</span>
            <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {data.similarProducts.map((sim) => (
            <article
              key={sim.slug}
              className="flex h-full flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs transition-all hover:-translate-y-0.5 hover:border-emerald-500/40 hover:shadow-md"
            >
              <div>
                <div className="mb-2.5 flex items-center justify-between text-[10px] font-bold">
                  <span dir="ltr" className="uppercase tracking-wider text-slate-400">
                    {sim.brand}
                  </span>
                  <span className="text-emerald-600">{tCommon("inStock")}</span>
                </div>

                <div className="aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#F4F7FA]">
                  <img
                    src={sim.image}
                    alt={sim.name}
                    className="h-full w-full object-cover"
                  />
                </div>

                <h3 className="mt-3 line-clamp-2 min-h-[2.5rem] text-sm font-bold leading-snug text-[#0B1528]">
                  {sim.name}
                </h3>

                <div className="mt-2 flex flex-wrap gap-1.5">
                  {sim.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4 space-y-2.5">
                <div>
                  <span className="block text-[10px] text-slate-400">
                    {tCart("formula1Title")}
                  </span>
                  <span className="ltr-keep text-lg font-extrabold text-[#0B1528]">
                    {formatLocalizedPriceDA(sim.cashPriceDA, locale)}
                  </span>
                </div>

                <div className="rounded-xl bg-[#F8FAFC] border border-slate-100 px-3 py-2 text-[11px]">
                  <span className="ltr-keep block font-bold text-emerald-700">
                    {formatLocalizedPriceDA(sim.monthlyDA, locale)}
                    {tCommon("perMonth")}
                  </span>
                </div>

                <Link
                  href={`/produits/${sim.slug}`}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white transition-colors hover:bg-emerald-700"
                >
                  <span>{tCommon("viewProduct")}</span>
                  <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 px-4 py-2.5 shadow-[0_-4px_20px_rgba(11,21,40,0.08)] backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {selectedFormula === 1
                ? tCart("formula1Title")
                : selectedFormula === 2
                  ? tCart("formula2Title")
                  : tCart("formula3Title")}
            </span>
            <span className="ltr-keep block truncate text-base font-black text-[#0B1528]">
              {formatLocalizedPriceDA(data.cashPriceDA * quantity, locale)}
            </span>
          </div>
          <button
            type="button"
            onClick={() =>
              addToCart(data.storeProduct, quantity, selectedFormula, selectedColor)
            }
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>
              {tCommon("addToCart")} ({quantity})
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

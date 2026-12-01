"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Banknote,
  Box,
  Check,
  CheckCircle2,
  Cpu,
  Layers,
  MessageCircle,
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
  Wrench,
  Zap,
} from "lucide-react";
import {
  formatSpacedDA,
  getProductColorOptions,
  type ProductDetailData,
  type ProductSpecCard,
} from "@/data/productDetails";
import { useStore } from "@/context/StoreContext";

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

export function ProductDetailClient({ data }: { data: ProductDetailData }) {
  const { addToCart } = useStore();

  const colorOptions = getProductColorOptions(data.categorySlug, data.name);

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedColor, setSelectedColor] = useState(colorOptions[0]?.name ?? "Inox / Noir");
  const [selectedFormula, setSelectedFormula] = useState<1 | 2 | 3>(1);
  const [quantity, setQuantity] = useState(1);
  const [activeSpecTab, setActiveSpecTab] = useState<"specs" | "dimensions" | "reviews">(
    "specs"
  );
  const [copiedLink, setCopiedLink] = useState(false);

  const activeImage = data.gallery[selectedImageIdx] || data.gallery[0];

  const handleShare = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => { });
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const primaryCtaLabel =
    selectedFormula === 1
      ? `Ajouter au panier — Achat Cash (${formatSpacedDA(data.cashPriceDA * quantity)} DA)`
      : selectedFormula === 2
        ? `Ajouter au panier — Avec Avance libre (${formatSpacedDA(data.cashPriceDA * quantity)} DA)`
        : `Ajouter au panier — Facilité 3 mois (${formatSpacedDA(data.cashPriceDA * quantity)} DA)`;

  return (
    <div className="bg-[#F8FAFC]">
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
                  <span className="rounded-md bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-700">
                    {data.warrantyBadge}
                  </span>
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
                <span className="inline-flex items-center gap-1">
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
                <span className="text-slate-400">({data.reviewCount} avis vérifiés)</span>
              </div>
            </div>

            {/* Titre & Réf */}
            <div>
              <h1 className="text-xl font-extrabold leading-tight tracking-tight text-[#0B1528] sm:text-2xl">
                {data.name}
              </h1>
              <p className="mt-1 text-[11px] font-medium text-slate-400">{data.reference}</p>
            </div>

            {/* Prix Normal Public */}
            <div className="flex flex-col gap-2.5 rounded-xl border border-slate-200/90 bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  PRIX NORMAL PUBLIC
                </span>
                <div className="mt-0.5 flex items-baseline gap-1.5">
                  <span className="text-2xl font-black tracking-tight text-[#0B1528]">
                    {formatSpacedDA(data.cashPriceDA)}
                  </span>
                  <span className="text-sm font-extrabold text-emerald-600">DA</span>
                </div>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-1.5 text-[11px] text-slate-600">
                <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>Prix net sans majoration • Garantie et TVA incluses</span>
              </div>
            </div>

            {/* Sélecteur de couleur */}
            <div className="rounded-xl border border-slate-200/90 bg-white p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-[#0B1528]">
                  Couleur souhaitée :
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
                    <div className="text-right shrink-0">
                      <span className="block text-sm font-extrabold text-[#0B1528]">
                        {formatSpacedDA(data.cashPriceDA)} DA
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
                    <div className="text-right shrink-0">
                      <span className="block text-sm font-extrabold text-[#0B1528]">
                        {formatSpacedDA(data.cashPriceDA)} DA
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

                  <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-slate-50 border border-slate-100 p-3 text-xs">
                    <div>
                      <span className="block text-[10px] text-slate-500">
                        Avance initiale :
                      </span>
                      <span className="font-extrabold text-emerald-700">
                        Montant libre (au choix)
                      </span>
                    </div>
                    <div className="text-right">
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
                    <div className="text-right shrink-0">
                      <span className="block text-sm font-extrabold text-[#0B1528]">
                        {formatSpacedDA(data.cashPriceDA)} DA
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

                  <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 border border-slate-100 p-2.5 text-center">
                    <div className="rounded-lg bg-white p-2 border border-slate-100">
                      <span className="block text-[9px] text-slate-400">1er versement</span>
                      <span className="text-xs font-extrabold text-[#0B1528]">
                        {formatSpacedDA(data.installmentMonths[0])} DA
                      </span>
                    </div>
                    <div className="rounded-lg bg-white p-2 border border-slate-100">
                      <span className="block text-[9px] text-slate-400">2e (30 jours)</span>
                      <span className="text-xs font-extrabold text-emerald-700">
                        {formatSpacedDA(data.installmentMonths[1])} DA
                      </span>
                    </div>
                    <div className="rounded-lg bg-white p-2 border border-slate-100">
                      <span className="block text-[9px] text-slate-400">3e (60 jours)</span>
                      <span className="text-xs font-extrabold text-[#0B1528]">
                        {formatSpacedDA(data.installmentMonths[2])} DA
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

              <div className="flex items-center gap-2.5">
                <a
                  href="tel:+213793722648"
                  className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[#0B1528] px-4 text-xs font-bold text-white transition-colors hover:bg-slate-800 sm:text-sm"
                >
                  <Phone className="h-4 w-4 text-emerald-400" />
                  <span>Commander par Tél : 0793 72 26 48</span>
                </a>
                <a
                  href="https://wa.me/213793722648"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Contacter sur WhatsApp"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-white transition-colors hover:bg-emerald-400"
                >
                  <MessageCircle className="h-5 w-5" />
                </a>
              </div>

              {/* 3 mini-badges réassurance */}
              <div className="grid grid-cols-3 gap-2 pt-1">
                <div className="flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white px-2.5 py-2 text-[10px] font-semibold text-slate-600">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span>Déballage &amp; vérification avant paiement</span>
                </div>
                <div className="flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white px-2.5 py-2 text-[10px] font-semibold text-slate-600">
                  <Wrench className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span>SAV certifié réseau constructeur</span>
                </div>
                <div className="flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white px-2.5 py-2 text-[10px] font-semibold text-slate-600">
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

            {/* 3 Onglets */}
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setActiveSpecTab("specs")}
                className={`rounded-lg px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${activeSpecTab === "specs"
                  ? "bg-[#0B1528] text-white"
                  : "text-slate-600 hover:text-[#0B1528]"
                  }`}
              >
                Fiche Technique
              </button>
              <button
                type="button"
                onClick={() => setActiveSpecTab("dimensions")}
                className={`rounded-lg px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${activeSpecTab === "dimensions"
                  ? "bg-[#0B1528] text-white"
                  : "text-slate-600 hover:text-[#0B1528]"
                  }`}
              >
                Manuel &amp; Dimensions
              </button>
              <button
                type="button"
                onClick={() => setActiveSpecTab("reviews")}
                className={`rounded-lg px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${activeSpecTab === "reviews"
                  ? "bg-[#0B1528] text-white"
                  : "text-slate-600 hover:text-[#0B1528]"
                  }`}
              >
                Avis Clients ({data.reviewCount})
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
            <div className="mt-7 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 space-y-3 text-sm text-slate-700">
              <h3 className="text-base font-extrabold text-[#0B1528]">
                Guide d&apos;installation &amp; dimensions
              </h3>
              <p className="text-xs leading-relaxed text-slate-600">
                Prévoyez un dégagement de 5 cm à l&apos;arrière et sur les côtés pour assurer
                une ventilation optimale du condenseur. La notice multilingue (Français /
                Arabe) et la carte de garantie officielle sont incluses dans l&apos;emballage
                d&apos;origine.
              </p>
            </div>
          )}

          {activeSpecTab === "reviews" && (
            <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-3">
              {[
                {
                  author: "Karim B. — Alger",
                  text: "Livré en 24h à Hydra, déballage devant le livreur, appareil scellé et très silencieux.",
                },
                {
                  author: "Nadia M. — Oran",
                  text: "Formule avec avance très pratique, aucun frais supplémentaire. Service client sérieux.",
                },
                {
                  author: "Sofiane K. — Constantine",
                  text: "Très grande capacité et finition inox magnifique. Je recommande Électroménager Monde.",
                },
              ].map((rev) => (
                <div
                  key={rev.author}
                  className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5"
                >
                  <div className="flex items-center gap-1 text-amber-400">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-current" />
                    ))}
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
          )}
        </div>
      </section>

      {/* 3. Produits similaires */}
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-600">
              VOUS POURRIEZ AUSSI AIMER
            </span>
            <h2 className="mt-0.5 text-xl font-extrabold tracking-tight text-[#0B1528]">
              Produits similaires
            </h2>
            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              Découvrez d&apos;autres appareils sélectionnés pour votre foyer.
            </p>
          </div>

          <Link
            href={`/categories/${data.categorySlug}`}
            className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 hover:underline self-start sm:self-auto"
          >
            <span>Voir tout le rayon {data.categoryName.toLowerCase()}</span>
            <ArrowRight className="h-3.5 w-3.5" />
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
                  <span className="uppercase tracking-wider text-slate-400">
                    {sim.brand}
                  </span>
                  <span className="text-emerald-600">EN STOCK</span>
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
                  <span className="block text-[10px] text-slate-400">Prix comptant</span>
                  <span className="text-lg font-extrabold text-[#0B1528]">
                    {formatSpacedDA(sim.cashPriceDA)} DA
                  </span>
                </div>

                <div className="rounded-xl bg-[#F8FAFC] border border-slate-100 px-3 py-2 text-[11px]">
                  <span className="block font-semibold text-slate-600">
                    Facilité (+25%) : {formatSpacedDA(sim.installmentPriceDA)} DA
                  </span>
                  <span className="block font-bold text-emerald-700">
                    Dès {formatSpacedDA(sim.monthlyDA)} DA/mois
                  </span>
                </div>

                <Link
                  href={`/produits/${sim.slug}`}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white transition-colors hover:bg-emerald-700"
                >
                  <span>Voir le produit</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

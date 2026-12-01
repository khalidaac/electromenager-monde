"use client";

import React, { useMemo, useState } from "react";
import { Edit3, Percent, Plus, Save, Tag, Trash2, X } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { useAdmin } from "@/lib/admin/AdminContext";
import type { AdminPromotion } from "@/lib/admin/types";
import { formatDA } from "@/lib/admin/utils";
import { PROMO_CATEGORIES, type PromoCategoryKey } from "@/data/promotions";

export default function AdminPromotionsPage() {
  const {
    promotions,
    products,
    createPromotion,
    updatePromotion,
    deletePromotion,
    togglePromotionActive,
  } = useAdmin();

  const [catFilter, setCatFilter] = useState<string>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminPromotion | null>(null);

  const [title, setTitle] = useState("");
  const [brand, setBrand] = useState("SAMSUNG");
  const [categoryKey, setCategoryKey] = useState<PromoCategoryKey>("froid");
  const [productId, setProductId] = useState("");
  const [originalPriceDA, setOriginalPriceDA] = useState("150000");
  const [promoPriceDA, setPromoPriceDA] = useState("125000");
  const [code, setCode] = useState("");
  const [image, setImage] = useState("/images/cat-fridge.png");
  const [startsAt, setStartsAt] = useState("2026-11-01");
  const [endsAt, setEndsAt] = useState("2026-12-31");
  const [active, setActive] = useState(true);

  const filtered = useMemo(() => {
    if (catFilter === "all") return promotions;
    return promotions.filter((p) => p.categoryKey === catFilter);
  }, [promotions, catFilter]);

  const openCreate = () => {
    setEditing(null);
    setTitle("");
    setBrand("SAMSUNG");
    setCategoryKey("froid");
    setProductId("");
    setOriginalPriceDA("150000");
    setPromoPriceDA("125000");
    setCode("");
    setImage("/images/cat-fridge.png");
    setStartsAt("2026-11-26");
    setEndsAt("2026-12-31");
    setActive(true);
    setModalOpen(true);
  };

  const openEdit = (promo: AdminPromotion) => {
    setEditing(promo);
    setTitle(promo.title);
    setBrand(promo.brand);
    setCategoryKey(promo.categoryKey);
    setProductId(promo.productId ?? "");
    setOriginalPriceDA(String(promo.originalPriceDA));
    setPromoPriceDA(String(promo.promoPriceDA));
    setCode(promo.code ?? "");
    setImage(promo.image);
    setStartsAt(promo.startsAt);
    setEndsAt(promo.endsAt);
    setActive(promo.active);
    setModalOpen(true);
  };

  const handleLinkProduct = (id: string) => {
    setProductId(id);
    const prod = products.find((p) => p.id === id);
    if (!prod) return;
    setTitle(prod.name);
    setBrand(prod.brand);
    setImage(prod.image);
    const orig = prod.originalPriceDA || prod.priceDA;
    setOriginalPriceDA(String(orig));
    setPromoPriceDA(String(Math.round(orig * 0.85)));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const orig = Math.max(1000, Number(originalPriceDA) || 0);
    const promo = Math.max(500, Math.min(orig, Number(promoPriceDA) || 0));
    const discountPercent = Math.max(1, Math.round(((orig - promo) / orig) * 100));
    const catObj = PROMO_CATEGORIES.find((c) => c.key === categoryKey);

    const payload = {
      title: title.trim(),
      brand: brand.trim().toUpperCase(),
      productId: productId || undefined,
      categoryKey,
      categoryName: catObj?.label ?? "Froid",
      originalPriceDA: orig,
      promoPriceDA: promo,
      discountPercent,
      code: code.trim() ? code.trim().toUpperCase() : undefined,
      stockLabel: "En stock",
      image: image.trim() || "/images/cat-fridge.png",
      highlights: [`-${discountPercent}% immédiat`, "Garantie 24 mois", "Livraison 58 Wilayas"],
      startsAt,
      endsAt,
      active,
      isDemo: false,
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
      title="Promotions & Réductions"
      subtitle="Créez des offres promotionnelles, codes promo et remises en DA."
      actions={
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Créer une promotion
        </button>
      }
    >
      <div className="mb-5 flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-2xs">
        <button
          type="button"
          onClick={() => setCatFilter("all")}
          className={`rounded-xl px-3.5 py-1.5 text-xs font-bold cursor-pointer ${
            catFilter === "all"
              ? "bg-[#0B1528] text-white"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          Toutes ({promotions.length})
        </button>
        {PROMO_CATEGORIES.map((cat) => (
          <button
            key={cat.key}
            type="button"
            onClick={() => setCatFilter(cat.key)}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-bold cursor-pointer ${
              catFilter === cat.key
                ? "bg-[#0B1528] text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((promo) => (
          <div
            key={promo.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs"
          >
            <div>
              <div className="flex items-start gap-3">
                <img
                  src={promo.image}
                  alt={promo.title}
                  className="h-16 w-20 shrink-0 rounded-xl border border-slate-200 bg-slate-50 object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-extrabold text-white">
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
                      {promo.active ? "Active" : "En pause"}
                    </button>
                  </div>
                  <p className="mt-1 text-[10px] font-bold uppercase text-emerald-700">
                    {promo.brand} • {promo.categoryName}
                  </p>
                  <h3 className="line-clamp-2 text-sm font-bold text-[#0B1528]">
                    {promo.title}
                  </h3>
                </div>
              </div>

              <div className="mt-4 flex items-baseline justify-between rounded-xl bg-slate-50 px-3 py-2.5">
                <div>
                  <span className="text-base font-extrabold text-emerald-700">
                    {formatDA(promo.promoPriceDA)}
                  </span>
                  <span className="ml-2 text-xs text-slate-400 line-through">
                    {formatDA(promo.originalPriceDA)}
                  </span>
                </div>
                {promo.code && (
                  <span className="inline-flex items-center gap-1 rounded-lg border border-dashed border-emerald-400 bg-emerald-50 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-800">
                    <Tag className="h-3 w-3" />
                    {promo.code}
                  </span>
                )}
              </div>

              <p className="mt-2 text-[11px] text-slate-500">
                Valable du <strong>{promo.startsAt}</strong> au{" "}
                <strong>{promo.endsAt}</strong>
              </p>
            </div>

            <div className="mt-4 flex items-center justify-end gap-1.5 border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => openEdit(promo)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-[#0B1528] hover:bg-slate-100 cursor-pointer"
              >
                <Edit3 className="h-3.5 w-3.5" />
                Modifier
              </button>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm(`Supprimer la promotion « ${promo.title} » ?`)) {
                    deletePromotion(promo.id);
                  }
                }}
                className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer"
                title="Supprimer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs"
            onClick={() => setModalOpen(false)}
          />
          <div className="relative z-10 w-full max-w-xl rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-extrabold text-[#0B1528]">
                {editing ? "Modifier la promotion" : "Nouvelle offre promotionnelle"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-3.5 text-xs">
              <div>
                <label className="mb-1 block font-bold text-[#0B1528]">
                  Lier un produit existant (optionnel)
                </label>
                <select
                  value={productId}
                  onChange={(e) => handleLinkProduct(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-[#0B1528]"
                >
                  <option value="">-- Offre libre / manuelle --</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({formatDA(p.priceDA)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="mb-1 block font-bold text-[#0B1528]">Titre de l&apos;offre *</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[#0B1528]"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-[#0B1528]">Rayon promo</label>
                  <select
                    value={categoryKey}
                    onChange={(e) => setCategoryKey(e.target.value as PromoCategoryKey)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-[#0B1528]"
                  >
                    {PROMO_CATEGORIES.map((c) => (
                      <option key={c.key} value={c.key}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block font-bold text-[#0B1528]">Prix initial (DA) *</label>
                  <input
                    type="number"
                    required
                    min={1000}
                    value={originalPriceDA}
                    onChange={(e) => setOriginalPriceDA(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[#0B1528]"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-[#0B1528]">Prix promo (DA) *</label>
                  <input
                    type="number"
                    required
                    min={500}
                    value={promoPriceDA}
                    onChange={(e) => setPromoPriceDA(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold text-emerald-700"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-[#0B1528]">Code promo</label>
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="EX: HIVER15"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-sm uppercase text-[#0B1528]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-[#0B1528]">Début</label>
                  <input
                    type="date"
                    value={startsAt}
                    onChange={(e) => setStartsAt(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[#0B1528]"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-[#0B1528]">Fin</label>
                  <input
                    type="date"
                    value={endsAt}
                    onChange={(e) => setEndsAt(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[#0B1528]"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 font-semibold text-[#0B1528] cursor-pointer">
                <input
                  type="checkbox"
                  checked={active}
                  onChange={(e) => setActive(e.target.checked)}
                />
                Promotion active immédiatement
              </label>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 font-bold text-slate-600 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 font-bold text-white hover:bg-emerald-700 cursor-pointer"
                >
                  <Save className="h-3.5 w-3.5" />
                  Enregistrer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}

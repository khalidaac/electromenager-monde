"use client";

import React, { useMemo, useState } from "react";
import { Award, Edit3, Plus, Save, Search, Trash2, X } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { BrandLogoMark } from "@/components/brands/BrandLogoMark";
import { useAdmin } from "@/lib/admin/AdminContext";
import type { AdminBrand } from "@/lib/admin/types";
import { formatDA, slugifyFR } from "@/lib/admin/utils";
import type { OfficialBrand } from "@/types/ecommerce";

export default function AdminBrandsPage() {
  const { brands, products, createBrand, updateBrand, deleteBrand } = useAdmin();

  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminBrand | null>(null);
  const [selectedBrandSlug, setSelectedBrandSlug] = useState<string | null>(null);

  const [displayName, setDisplayName] = useState("");
  const [wordmark, setWordmark] = useState("");
  const [tagline, setTagline] = useState("");
  const [description, setDescription] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [styleVariant, setStyleVariant] = useState<OfficialBrand["styleVariant"]>("default");
  const [officialBadge, setOfficialBadge] = useState(true);
  const [featured, setFeatured] = useState(true);
  const [active, setActive] = useState(true);

  const filteredBrands = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return brands;
    return brands.filter(
      (b) =>
        b.displayName.toLowerCase().includes(q) ||
        b.tagline.toLowerCase().includes(q) ||
        b.slug.toLowerCase().includes(q)
    );
  }, [brands, search]);

  const openCreate = () => {
    setEditing(null);
    setDisplayName("");
    setWordmark("");
    setTagline("Électroménager certifié");
    setDescription("");
    setLogoUrl("");
    setStyleVariant("default");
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
    setLogoUrl(brand.logoUrl ?? "");
    setStyleVariant(brand.styleVariant);
    setOfficialBadge(Boolean(brand.officialBadge));
    setFeatured(brand.featured);
    setActive(brand.active);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) return;
    const payload = {
      displayName: displayName.trim(),
      wordmark: wordmark.trim() || displayName.trim().toUpperCase(),
      tagline: tagline.trim() || "Partenaire officiel",
      description:
        description.trim() ||
        `Produits officiels ${displayName.trim()} garantis 24 mois.`,
      logoUrl: logoUrl.trim() || undefined,
      styleVariant,
      officialBadge,
      popular: featured,
      featured,
      active,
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
      title="Gestion des marques"
      subtitle="Administrez les marques partenaires, leurs logos, descriptions et produits associés."
      actions={
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Nouvelle marque
        </button>
      }
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher une marque..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs sm:text-sm text-[#0B1528] focus:border-emerald-600 focus:bg-white focus:outline-none"
          />
        </div>
        <span className="text-xs font-semibold text-slate-500">
          {filteredBrands.length} marque(s) enregistrée(s)
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filteredBrands.map((brand) => {
          const brandProducts = products.filter((p) => p.brandSlug === brand.slug);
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
                        {brand.tagline}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(brand)}
                      className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 cursor-pointer"
                      title="Modifier"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (
                          window.confirm(`Supprimer la marque « ${brand.displayName} » ?`)
                        ) {
                          deleteBrand(brand.id);
                        }
                      }}
                      className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer"
                      title="Supprimer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-slate-500">
                  {brand.description}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                <div className="flex items-center gap-1.5">
                  {brand.officialBadge && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                      <Award className="h-3 w-3" />
                      Officiel
                    </span>
                  )}
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      brand.active
                        ? "bg-slate-100 text-[#0B1528]"
                        : "bg-rose-50 text-rose-600"
                    }`}
                  >
                    {brand.active ? "Active" : "Inactive"}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedBrandSlug(brand.slug)}
                  className="font-bold text-emerald-600 hover:underline cursor-pointer"
                >
                  {brandProducts.length} produit(s) →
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
                Produits associés ({selectedBrandProducts.length})
              </h2>
              <button
                type="button"
                onClick={() => setSelectedBrandSlug(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 max-h-96 space-y-2.5 overflow-y-auto">
              {selectedBrandProducts.length === 0 ? (
                <p className="py-8 text-center text-xs text-slate-500">
                  Aucun produit du catalogue n&apos;est encore rattaché à cette marque.
                </p>
              ) : (
                selectedBrandProducts.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-2.5 text-xs"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={p.image}
                        alt={p.name}
                        className="h-10 w-12 rounded-lg object-cover bg-slate-100"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-bold text-[#0B1528]">{p.name}</p>
                        <p className="text-[11px] text-slate-500">
                          {p.categoryName} • Stock : {p.stockQuantity}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 font-extrabold text-emerald-700">
                      {formatDA(p.priceDA)}
                    </span>
                  </div>
                ))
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
          <div className="relative z-10 w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-extrabold text-[#0B1528]">
                {editing ? "Modifier la marque" : "Nouvelle marque"}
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
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-[#0B1528]">
                    Nom affiché *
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
                    Wordmark logo
                  </label>
                  <input
                    type="text"
                    value={wordmark}
                    onChange={(e) => setWordmark(e.target.value)}
                    placeholder="EX: SAMSUNG"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[#0B1528]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-[#0B1528]">Slogan</label>
                  <input
                    type="text"
                    value={tagline}
                    onChange={(e) => setTagline(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[#0B1528]"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-[#0B1528]">
                    Style logo typographique
                  </label>
                  <select
                    value={styleVariant}
                    onChange={(e) =>
                      setStyleVariant(e.target.value as OfficialBrand["styleVariant"])
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-[#0B1528]"
                  >
                    <option value="default">Standard</option>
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
                  URL logo personnalisé (optionnel)
                </label>
                <input
                  type="text"
                  value={logoUrl}
                  onChange={(e) => setLogoUrl(e.target.value)}
                  placeholder="https://... ou /images/..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[#0B1528]"
                />
              </div>

              <div>
                <label className="mb-1 block font-bold text-[#0B1528]">Description</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[#0B1528]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <label className="inline-flex items-center gap-2 font-semibold text-[#0B1528] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={officialBadge}
                    onChange={(e) => setOfficialBadge(e.target.checked)}
                  />
                  Badge Distributeur Officiel
                </label>
                <label className="inline-flex items-center gap-2 font-semibold text-[#0B1528] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={(e) => setActive(e.target.checked)}
                  />
                  Active
                </label>
              </div>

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

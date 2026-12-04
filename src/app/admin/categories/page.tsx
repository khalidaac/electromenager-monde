"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { Edit3, FolderTree, Languages, Plus, Save, Trash2, X } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import { useAdmin } from "@/lib/admin/AdminContext";
import { useAdminI18n } from "@/lib/admin/AdminI18nContext";
import type { AdminCategory } from "@/lib/admin/types";
import { slugifyFR } from "@/lib/admin/utils";
import { localizeCategory } from "@/lib/i18n/localize";
import type { LocalizedEntityContent } from "@/types/ecommerce";

export default function AdminCategoriesPage() {
  const {
    categories,
    products,
    createCategory,
    updateCategory,
    deleteCategory,
    addSubCategory,
    removeSubCategory,
  } = useAdmin();
  const { adminLocale } = useAdminI18n();
  const t = useTranslations("Admin.categoriesPage");
  const tCommon = useTranslations("Admin.common");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminCategory | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [nameAr, setNameAr] = useState("");
  const [descEn, setDescEn] = useState("");
  const [descAr, setDescAr] = useState("");
  const [image, setImage] = useState("https://ik.imagekit.io/vcnui50e1l/images/cat-fridge.png");
  const [featured, setFeatured] = useState(true);
  const [active, setActive] = useState(true);
  const [subInputs, setSubInputs] = useState<Record<string, string>>({});

  const openCreate = () => {
    setEditing(null);
    setName("");
    setDescription("");
    setNameEn("");
    setNameAr("");
    setDescEn("");
    setDescAr("");
    setImage("https://ik.imagekit.io/vcnui50e1l/images/cat-fridge.png");
    setFeatured(true);
    setActive(true);
    setModalOpen(true);
  };

  const openEdit = (cat: AdminCategory) => {
    setEditing(cat);
    setName(cat.name);
    setDescription(cat.description);
    setNameEn(cat.translations?.en?.name ?? "");
    setNameAr(cat.translations?.ar?.name ?? "");
    setDescEn(cat.translations?.en?.description ?? "");
    setDescAr(cat.translations?.ar?.description ?? "");
    setImage(cat.image);
    setFeatured(cat.featured);
    setActive(cat.active);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const buildEntry = (
      n: string,
      d: string,
      existing?: LocalizedEntityContent
    ): LocalizedEntityContent | undefined => {
      const next: LocalizedEntityContent = { ...existing };
      if (n.trim()) next.name = n.trim();
      else delete next.name;
      if (d.trim()) next.description = d.trim();
      else delete next.description;
      return Object.keys(next).length > 0 ? next : undefined;
    };

    const enEntry = buildEntry(nameEn, descEn, editing?.translations?.en);
    const arEntry = buildEntry(nameAr, descAr, editing?.translations?.ar);
    const translations =
      enEntry || arEntry
        ? {
            ...(editing?.translations ?? {}),
            ...(enEntry ? { en: enEntry } : {}),
            ...(arEntry ? { ar: arEntry } : {}),
          }
        : undefined;

    if (editing) {
      updateCategory(editing.id, {
        name: name.trim(),
        description: description.trim(),
        image: image.trim() || "https://ik.imagekit.io/vcnui50e1l/images/cat-fridge.png",
        featured,
        active,
        translations,
      });
    } else {
      createCategory({
        slug: slugifyFR(name.trim()),
        name: name.trim(),
        description: description.trim() || "Univers produits Électroménager Monde",
        image: image.trim() || "https://ik.imagekit.io/vcnui50e1l/images/cat-fridge.png",
        featured,
        active,
        subCategories: [],
        translations,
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
          {t("newCategory")}
        </button>
      }
    >
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {categories.map((cat) => {
          const linkedCount = products.filter((p) => p.categorySlug === cat.slug).length;
          const localized = localizeCategory(cat, adminLocale);
          return (
            <div
              key={cat.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={cat.image}
                      alt={localized.name}
                      className="h-14 w-14 shrink-0 rounded-2xl border border-slate-200 bg-slate-50 object-cover"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="truncate text-base font-extrabold text-[#0B1528]">
                          {localized.name}
                        </h3>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            cat.active
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {cat.active ? t("active") : t("hidden")}
                        </span>
                      </div>
                      <p className="text-[11px] font-mono text-slate-400" dir="ltr">
                        /{cat.slug}
                      </p>
                      <p className="mt-0.5 text-xs font-bold text-emerald-700">
                        {t("linkedProducts", { count: linkedCount })}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(cat)}
                      className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 cursor-pointer"
                      title={tCommon("edit")}
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(t("deleteConfirm", { name: localized.name }))) {
                          deleteCategory(cat.id);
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
                  {localized.description}
                </p>

                {/* Sous-catégories */}
                <div className="mt-4 border-t border-slate-100 pt-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <FolderTree className="h-3.5 w-3.5 text-emerald-600" />
                    {t("subCategories", { count: cat.subCategories.length })}
                  </div>

                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {localized.subCategories.map((sub) => (
                      <span
                        key={sub.id}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-[#0B1528]"
                      >
                        {sub.name}
                        <button
                          type="button"
                          onClick={() => removeSubCategory(cat.id, sub.id)}
                          className="text-slate-400 hover:text-rose-600 cursor-pointer"
                          title={t("remove")}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const val = subInputs[cat.id] ?? "";
                      if (!val.trim()) return;
                      addSubCategory(cat.id, val);
                      setSubInputs((prev) => ({ ...prev, [cat.id]: "" }));
                    }}
                    className="mt-3 flex gap-2"
                  >
                    <input
                      type="text"
                      value={subInputs[cat.id] ?? ""}
                      onChange={(e) =>
                        setSubInputs((prev) => ({ ...prev, [cat.id]: e.target.value }))
                      }
                      placeholder={t("addSubPlaceholder")}
                      className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-[#0B1528] focus:border-emerald-600 focus:bg-white focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-[#0B1528] px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer"
                    >
                      {tCommon("add")}
                    </button>
                  </form>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modale Catégorie */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs"
            onClick={() => setModalOpen(false)}
          />
          <div className="relative z-10 max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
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
                <label className="mb-1 block font-bold text-[#0B1528]">{t("name")}</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-[#0B1528]"
                />
              </div>

              <div>
                <label className="mb-1 block font-bold text-[#0B1528]">
                  {t("description")}
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-[#0B1528]"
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
                      {tCommon("nameEn")}
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={nameEn}
                      onChange={(e) => setNameEn(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-[#0B1528]"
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

              <ImageUploadField
                label={t("image")}
                value={image}
                onChange={setImage}
                folder="/images/categories"
              />

              <div className="flex items-center gap-5">
                <label className="inline-flex items-center gap-2 font-semibold text-[#0B1528] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={(e) => setActive(e.target.checked)}
                    className="rounded text-emerald-600"
                  />
                  {t("catActive")}
                </label>
                <label className="inline-flex items-center gap-2 font-semibold text-[#0B1528] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={featured}
                    onChange={(e) => setFeatured(e.target.checked)}
                    className="rounded text-emerald-600"
                  />
                  {t("featured")}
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

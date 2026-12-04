"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import {
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  Save,
  Search,
  ShoppingBag,
  Trash2,
  User,
  X,
} from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { OrderStatusBadge } from "@/components/admin/StatusBadge";
import { useAdmin } from "@/lib/admin/AdminContext";
import { useAdminI18n } from "@/lib/admin/AdminI18nContext";
import type { AdminCustomer, AdminOrder } from "@/lib/admin/types";
import { normalizeAlgerianPhoneForWhatsApp } from "@/lib/admin/utils";
import {
  formatLocalizedDate,
  formatLocalizedPriceDA,
  localizeProduct,
  localizeWilaya,
} from "@/lib/i18n/localize";
import { DEFAULT_WILAYA, WILAYAS_ALGERIE } from "@/data/wilayas";

interface EnrichedCustomer extends AdminCustomer {
  orders: AdminOrder[];
  totalSpentDA: number;
}

export default function AdminClientsPage() {
  const { customers, orders, products, createCustomer, deleteCustomer } = useAdmin();
  const { adminLocale } = useAdminI18n();
  const t = useTranslations("Admin.clientsPage");
  const tCommon = useTranslations("Admin.common");

  const [search, setSearch] = useState("");
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [wilaya, setWilaya] = useState(DEFAULT_WILAYA);
  const [commune, setCommune] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("q");
    if (q) setSearch(q);
  }, []);

  const enrichedCustomers = useMemo<EnrichedCustomer[]>(() => {
    const normalizePhone = (p: string) => p.replace(/\s+/g, "");
    return customers.map((c) => {
      const custOrders = orders.filter(
        (o) => normalizePhone(o.customer.phone) === normalizePhone(c.phone)
      );
      const totalSpentDA = custOrders
        .filter((o) => o.status !== "annulee")
        .reduce((s, o) => s + o.totalDA, 0);
      return { ...c, orders: custOrders, totalSpentDA };
    });
  }, [customers, orders]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return enrichedCustomers;
    return enrichedCustomers.filter(
      (c) =>
        c.fullName.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.wilaya.toLowerCase().includes(q) ||
        c.commune.toLowerCase().includes(q)
    );
  }, [enrichedCustomers, search]);

  const selectedCustomer = useMemo(
    () => enrichedCustomers.find((c) => c.id === selectedCustomerId) ?? null,
    [enrichedCustomers, selectedCustomerId]
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim()) return;
    createCustomer({
      fullName: fullName.trim(),
      phone: phone.trim(),
      wilaya,
      commune: commune.trim() || "Centre",
      address: address.trim() || "Algérie",
      notes: notes.trim() || undefined,
      isDemo: false,
    });
    setCreateOpen(false);
    setFullName("");
    setPhone("");
    setCommune("");
    setAddress("");
    setNotes("");
  };

  return (
    <AdminShell
      title={t("title")}
      subtitle={t("subtitle")}
      actions={
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          {t("addCustomer")}
        </button>
      }
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
        <div className="relative w-full max-w-md">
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
          {t("customersCount", { count: filtered.length })}
        </span>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
        {/* Vue Cartes Mobile */}
        <div className="divide-y divide-slate-100 md:hidden">
          {filtered.map((cust) => {
            const waUrl = `https://wa.me/${normalizeAlgerianPhoneForWhatsApp(cust.phone)}`;
            return (
              <div
                key={`${cust.id}-mobile`}
                onClick={() => setSelectedCustomerId(cust.id)}
                className="flex items-center justify-between gap-3 p-4 hover:bg-slate-50/70 cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-sm font-extrabold text-[#0B1528]">
                    {cust.fullName.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-[#0B1528]">
                      {cust.fullName}
                    </p>
                    <p className="text-[11px] font-semibold text-slate-600" dir="ltr">
                      {cust.phone}
                    </p>
                    <p className="truncate text-[11px] text-slate-400">
                      {localizeWilaya(cust.wilaya, adminLocale)} •{" "}
                      {t("ordersShort", { count: cust.orders.length })} •{" "}
                      <strong className="text-emerald-700" dir="ltr">
                        {formatLocalizedPriceDA(cust.totalSpentDA, adminLocale)}
                      </strong>
                    </p>
                  </div>
                </div>

                <div
                  className="flex shrink-0 items-center gap-1"
                  onClick={(e) => e.stopPropagation()}
                >
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg bg-emerald-500/15 p-2 text-emerald-700 hover:bg-emerald-500/25"
                    title="WhatsApp"
                  >
                    <MessageCircle className="h-4 w-4" />
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(t("deleteConfirm", { name: cust.fullName }))) {
                        deleteCustomer(cust.id);
                      }
                    }}
                    className="rounded-lg border border-rose-200 p-2 text-rose-600 hover:bg-rose-50 cursor-pointer"
                    title={tCommon("delete")}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="hidden overflow-x-auto md:block">
          <table className="w-full text-start text-xs">
            <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">{t("colClient")}</th>
                <th className="px-4 py-3">{t("colPhone")}</th>
                <th className="px-4 py-3">{t("colWilayaCommune")}</th>
                <th className="px-4 py-3">{t("colOrders")}</th>
                <th className="px-4 py-3">{t("colTotalSpent")}</th>
                <th className="px-4 py-3 text-end">{t("colActions")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((cust) => {
                const waUrl = `https://wa.me/${normalizeAlgerianPhoneForWhatsApp(cust.phone)}`;
                return (
                  <tr
                    key={cust.id}
                    onClick={() => setSelectedCustomerId(cust.id)}
                    className="hover:bg-slate-50/80 cursor-pointer"
                  >
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-[#0B1528] font-extrabold">
                          {cust.fullName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-bold text-[#0B1528]">
                            {cust.fullName}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            {t("registeredOn", {
                              date: formatLocalizedDate(cust.createdAtISO, adminLocale),
                            })}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-[#0B1528]" dir="ltr">
                      {cust.phone}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-[#0B1528]">
                        {localizeWilaya(cust.wilaya, adminLocale)}
                      </div>
                      <div className="text-[11px] text-slate-500">{cust.commune}</div>
                    </td>
                    <td className="px-4 py-3.5 font-bold text-[#0B1528]">
                      {cust.orders.length}
                    </td>
                    <td className="px-4 py-3.5 font-extrabold text-emerald-700" dir="ltr">
                      {formatLocalizedPriceDA(cust.totalSpentDA, adminLocale)}
                    </td>
                    <td
                      className="px-4 py-3.5 text-end whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center gap-1">
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-lg bg-emerald-500/15 p-1.5 text-emerald-700 hover:bg-emerald-500/25"
                          title="WhatsApp"
                        >
                          <MessageCircle className="h-4 w-4" />
                        </a>
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(t("deleteConfirm", { name: cust.fullName }))) {
                              deleteCustomer(cust.id);
                            }
                          }}
                          className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer"
                          title={tCommon("delete")}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tiroir détail client */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={() => setSelectedCustomerId(null)}
          />
          <aside className="relative z-10 flex h-full w-full max-w-lg flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div className="flex items-center gap-2.5">
                <User className="h-5 w-5 text-emerald-600" />
                <h2 className="text-base font-extrabold text-[#0B1528]">
                  {selectedCustomer.fullName}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCustomerId(null)}
                aria-label={tCommon("close")}
                className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-6 text-xs">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2">
                <div className="flex items-center gap-2 font-bold text-[#0B1528]" dir="ltr">
                  <Phone className="h-4 w-4 text-emerald-600" />
                  {selectedCustomer.phone}
                </div>
                <div className="flex items-start gap-2 text-slate-600">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>
                    {localizeWilaya(selectedCustomer.wilaya, adminLocale)} —{" "}
                    {selectedCustomer.commune}, {selectedCustomer.address}
                  </span>
                </div>
                {selectedCustomer.notes && (
                  <p className="italic text-slate-500">{selectedCustomer.notes}</p>
                )}
              </div>

              <div>
                <h3 className="mb-3 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  <ShoppingBag className="h-4 w-4 text-emerald-600" />
                  {t("ordersHistory", { count: selectedCustomer.orders.length })}
                </h3>
                <div className="space-y-3">
                  {selectedCustomer.orders.length === 0 ? (
                    <p className="text-slate-500">{t("noOrders")}</p>
                  ) : (
                    selectedCustomer.orders.map((ord) => (
                      <div
                        key={ord.id}
                        className="rounded-2xl border border-slate-200 p-3.5 space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-extrabold text-[#0B1528]" dir="ltr">
                            {ord.reference}
                          </span>
                          <OrderStatusBadge status={ord.status} />
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {formatLocalizedDate(ord.createdAtISO, adminLocale)} •{" "}
                          {ord.items
                            .map((i) => {
                              const match = products.find((p) => p.id === i.product.id);
                              return localizeProduct(match ?? i.product, adminLocale).name;
                            })
                            .join(", ")}
                        </div>
                        <div className="flex items-center justify-between pt-1 font-bold">
                          <span className="text-slate-600">
                            {t("totalPrefix", {
                              amount: formatLocalizedPriceDA(ord.totalDA, adminLocale),
                            })}
                          </span>
                          <span className="text-emerald-700">
                            {t("paidPrefix", {
                              amount: formatLocalizedPriceDA(ord.paidDA, adminLocale),
                            })}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Modale ajout client */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs"
            onClick={() => setCreateOpen(false)}
          />
          <div className="relative z-10 w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-extrabold text-[#0B1528]">
                {t("newCustomerTitle")}
              </h2>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                aria-label={tCommon("close")}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="mt-4 space-y-3.5 text-xs">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-[#0B1528]">
                    {t("fullNameReq")}
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[#0B1528]"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-[#0B1528]">
                    {t("phoneReq")}
                  </label>
                  <input
                    type="tel"
                    dir="ltr"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[#0B1528]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-[#0B1528]">
                    {t("wilayaLabel")}
                  </label>
                  <select
                    value={wilaya}
                    onChange={(e) => setWilaya(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-[#0B1528]"
                  >
                    {WILAYAS_ALGERIE.map((w) => (
                      <option key={w} value={w}>
                        {localizeWilaya(w, adminLocale)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-bold text-[#0B1528]">
                    {t("communeLabel")}
                  </label>
                  <input
                    type="text"
                    value={commune}
                    onChange={(e) => setCommune(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[#0B1528]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-bold text-[#0B1528]">
                  {t("addressLabel")}
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[#0B1528]"
                />
              </div>

              <div>
                <label className="mb-1 block font-bold text-[#0B1528]">
                  {t("notesLabel")}
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[#0B1528]"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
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

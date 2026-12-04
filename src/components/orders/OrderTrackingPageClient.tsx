"use client";

import React, { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  PackageSearch,
  Search,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import {
  findTrackedOrderVerified,
  getTrackedOrderByReference,
  loadCustomerDeviceOrders,
  type TrackedOrderView,
} from "@/data/orderTracking";
import { formatLocalizedPriceDA, localizeProduct } from "@/lib/i18n/localize";
import { WarrantyBadge } from "@/components/ui/WarrantyBadge";
import { OrderTrackerTimeline } from "./OrderTrackerTimeline";

export function OrderTrackingPageClient() {
  const t = useTranslations("Tracking");
  const tCommon = useTranslations("Common");
  const tCategory = useTranslations("CategoryPages");
  const locale = useLocale() as AppLocale;

  const searchParams = useSearchParams();
  const initialRef = searchParams?.get("ref") ?? "";
  const initialPhone = searchParams?.get("phone") ?? "";

  const [query, setQuery] = useState(initialRef);
  const [phoneInput, setPhoneInput] = useState(initialPhone);
  const [hydrated, setHydrated] = useState(false);
  const [deviceOrders, setDeviceOrders] = useState<TrackedOrderView[]>([]);
  const [results, setResults] = useState<TrackedOrderView[]>([]);
  const [hasSearched, setHasSearched] = useState(Boolean(initialRef));
  const [loadingRemote, setLoadingRemote] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const runSearch = async (
    refTerm: string,
    phoneTerm: string,
    fallbackList: TrackedOrderView[]
  ) => {
    const cleanRef = refTerm.trim();
    const cleanPhone = phoneTerm.trim();

    if (!cleanRef) {
      setHasSearched(false);
      setErrorMessage(null);
      setResults(fallbackList.length > 0 ? [fallbackList[0]] : []);
      return;
    }

    setHasSearched(true);
    setErrorMessage(null);

    const deviceMatch = fallbackList.find(
      (o) => o.reference.toUpperCase() === cleanRef.toUpperCase()
    );
    const effectivePhone = cleanPhone || deviceMatch?.phone || "";

    if (!effectivePhone) {
      setResults([]);
      setErrorMessage(t("phoneRequired"));
      return;
    }

    const localVerified = findTrackedOrderVerified(cleanRef, effectivePhone);
    if (localVerified.status === "ok") {
      setResults([localVerified.order]);
    } else if (localVerified.status === "forbidden") {
      setResults([]);
    }

    setLoadingRemote(true);
    try {
      const res = await fetch(
        `/api/orders/track?ref=${encodeURIComponent(cleanRef)}&phone=${encodeURIComponent(effectivePhone)}`
      );
      if (res.status === 403) {
        setResults([]);
        setErrorMessage(t("forbiddenError"));
        return;
      }
      if (res.status === 404) {
        if (localVerified.status !== "ok") {
          setResults([]);
          setErrorMessage(t("notFound", { query: cleanRef }));
        }
        return;
      }
      if (res.ok) {
        const data = (await res.json()) as { orders?: TrackedOrderView[] };
        if (Array.isArray(data.orders) && data.orders.length > 0) {
          setResults(data.orders);
          setErrorMessage(null);
        }
      }
    } catch {
      if (localVerified.status === "forbidden") {
        setErrorMessage(t("forbiddenError"));
      }
    } finally {
      setLoadingRemote(false);
    }
  };

  useEffect(() => {
    setHydrated(true);
    const localList = loadCustomerDeviceOrders();
    setDeviceOrders(localList);

    if (initialRef.trim()) {
      const localMatch = localList.find(
        (o) => o.reference.toUpperCase() === initialRef.trim().toUpperCase()
      );
      const resolvedPhone = initialPhone.trim() || localMatch?.phone || "";
      if (resolvedPhone && !initialPhone.trim()) setPhoneInput(resolvedPhone);
      void runSearch(initialRef, resolvedPhone, localList);
    } else if (localList.length > 0) {
      const first = localList[0];
      const exact = getTrackedOrderByReference(first.reference);
      setQuery(first.reference);
      setPhoneInput(first.phone);
      setResults(exact ? [exact] : [first]);
      void runSearch(first.reference, first.phone, localList);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialRef, initialPhone]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    void runSearch(query, phoneInput, deviceOrders);
  };

  return (
    <div className="min-h-[75vh] bg-[#F8FAFC] py-8 sm:py-12">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-emerald-700"
          >
            <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
            <span>{tCommon("backToShop")}</span>
          </Link>
        </div>

        <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs sm:p-7 space-y-5">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <PackageSearch className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-xl font-black tracking-tight text-[#0B1528] sm:text-2xl">
                {t("title")}
              </h1>
              <p className="mt-1 text-xs leading-relaxed text-slate-500 sm:text-sm">
                {t("subtitle")}
              </p>
            </div>
          </div>

          <form onSubmit={handleSearch} className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
            <div className="relative sm:col-span-5">
              <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                dir="ltr"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("refPlaceholder")}
                aria-label={t("refPlaceholder")}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 ps-10 pe-4 text-sm text-[#0B1528] focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
            </div>
            <div className="sm:col-span-4">
              <input
                type="tel"
                dir="ltr"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                placeholder={t("phonePlaceholder")}
                aria-label={t("phonePlaceholder")}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-[#0B1528] focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="sm:col-span-3 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-xs font-extrabold text-white shadow-xs hover:bg-emerald-700 cursor-pointer sm:text-sm"
            >
              <Truck className="h-4 w-4" />
              <span>{t("submitBtn")}</span>
            </button>
          </form>

          {hydrated && deviceOrders.length > 0 && (
            <div className="border-t border-slate-100 pt-4">
              <p className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {t("deviceOrdersTitle", { count: deviceOrders.length })}
              </p>
              <div className="flex flex-wrap gap-2">
                {deviceOrders.map((ord) => {
                  const isActive = results.some((r) => r.reference === ord.reference);
                  return (
                    <button
                      key={ord.reference}
                      type="button"
                      onClick={() => {
                        setQuery(ord.reference);
                        setPhoneInput(ord.phone);
                        setErrorMessage(null);
                        setResults([ord]);
                        setHasSearched(true);
                        void runSearch(ord.reference, ord.phone, deviceOrders);
                      }}
                      className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition-colors cursor-pointer ${
                        isActive
                          ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                          : "border-slate-200 bg-slate-50 text-[#0B1528] hover:border-emerald-400"
                      }`}
                    >
                      <ShoppingBag className="h-3.5 w-3.5 text-emerald-600" />
                      <span dir="ltr" className="font-mono">
                        {ord.reference}
                      </span>
                      <span className="text-slate-400">•</span>
                      <span className="ltr-keep">
                        {formatLocalizedPriceDA(ord.totalDA, locale)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {!hydrated || (loadingRemote && results.length === 0) ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            {t("loading")}
          </div>
        ) : results.length > 0 ? (
          <div className="space-y-6">
            {results.map((ord) => (
              <div key={ord.reference} className="space-y-4">
                <OrderTrackerTimeline order={ord} />

                <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs sm:p-5">
                  <h3 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-slate-500">
                    {t("itemsTitle", {
                      count: ord.items.reduce((s, i) => s + i.quantity, 0),
                    })}
                  </h3>
                  <div className="divide-y divide-slate-100">
                    {ord.items.map((item) => {
                      const locProd = localizeProduct(item.product, locale);
                      return (
                        <div
                          key={`${item.product.id}-${item.formula}-${item.selectedColor ?? ""}`}
                          className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0 text-xs"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={item.product.image}
                              alt={locProd.name}
                              className="h-12 w-14 shrink-0 rounded-lg border border-slate-100 bg-slate-50 object-cover"
                            />
                            <div className="min-w-0">
                              <p className="truncate font-bold text-[#0B1528]">
                                {locProd.name}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                {t("qtyLabel", { qty: item.quantity })}
                                {item.selectedColor ? ` • ${item.selectedColor}` : ""}
                              </p>
                              <div className="mt-1">
                                <WarrantyBadge
                                  warrantyInput={item.product}
                                  locale={locale}
                                  variant="badge"
                                />
                              </div>
                            </div>
                          </div>
                          <span className="ltr-keep shrink-0 font-extrabold text-[#0B1528]">
                            {formatLocalizedPriceDA(
                              item.product.priceDA * item.quantity,
                              locale
                            )}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : hasSearched ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-3">
            <p className="text-sm font-bold text-[#0B1528]">
              {errorMessage ?? t("notFound", { query })}
            </p>
            <p className="text-xs text-slate-500">{t("notFoundHint")}</p>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white/70 p-8 text-center space-y-3">
            <p className="text-sm font-bold text-[#0B1528]">{t("noOrdersDevice")}</p>
            <Link
              href="/categories"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
            >
              {tCategory("allTitle")}
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

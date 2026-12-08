"use client";

import React, { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Info,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { useStore } from "@/context/StoreContext";
import { WarrantyBadge } from "@/components/ui/WarrantyBadge";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { computeAdvanceDeposit } from "@/data/wilayas";
import { formatLocalizedPriceDA, localizeProduct } from "@/lib/i18n/localize";
import { buildOrderHelpWhatsAppUrl } from "@/lib/whatsapp";
import type { CartItem, PurchaseFormula } from "@/types/ecommerce";

export function CartPageClient() {
  const t = useTranslations("Cart");
  const tCommon = useTranslations("Common");
  const tPromo = useTranslations("Promotions");
  const locale = useLocale() as AppLocale;
  const {
    cart,
    cartCount,
    cartTotalDA,
    updateQuantity,
    updateFormula,
    removeFromCart,
    clearCart,
  } = useStore();

  const [checkoutFormula, setCheckoutFormula] = useState<PurchaseFormula | null>(null);
  const [orderSubmitted, setOrderSubmitted] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerWilaya, setCustomerWilaya] = useState("16 - Alger");
  const [customerAddress, setCustomerAddress] = useState("");

  const cashItems = useMemo(() => cart.filter((i) => i.formula === 1), [cart]);
  const advanceItems = useMemo(() => cart.filter((i) => i.formula === 2), [cart]);
  const installmentItems = useMemo(() => cart.filter((i) => i.formula === 3), [cart]);

  const cashTotal = useMemo(
    () => cashItems.reduce((s, i) => s + i.product.priceDA * i.quantity, 0),
    [cashItems]
  );
  const advanceTotal = useMemo(
    () => advanceItems.reduce((s, i) => s + i.product.priceDA * i.quantity, 0),
    [advanceItems]
  );
  const advanceDepositTotal = useMemo(
    () => advanceItems.reduce((s, i) => s + computeAdvanceDeposit(i), 0),
    [advanceItems]
  );
  const advanceRestTotal = Math.max(0, advanceTotal - advanceDepositTotal);

  const installmentTotal = useMemo(
    () => installmentItems.reduce((s, i) => s + i.product.priceDA * i.quantity, 0),
    [installmentItems]
  );

  const activeFormulasCount =
    (cashItems.length > 0 ? 1 : 0) +
    (advanceItems.length > 0 ? 1 : 0) +
    (installmentItems.length > 0 ? 1 : 0);

  const handleOpenCheckout = (formula: PurchaseFormula) => {
    setOrderSubmitted(false);
    setCheckoutFormula(formula);
  };

  const handleConfirmOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setOrderSubmitted(true);
  };

  const scrollToFormula = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const renderFormulaSelector = (item: CartItem) => (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-[11px] font-medium text-slate-500">{t("changeFormula")} :</span>
      <select
        value={item.formula}
        onChange={(e) =>
          updateFormula(
            item.product.id,
            item.formula,
            Number(e.target.value) as PurchaseFormula,
            item.selectedColor ?? ""
          )
        }
        aria-label={t("changeFormula")}
        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0B1528] focus:border-emerald-500 focus:outline-none"
      >
        <option value={1}>
          {t("formula1Title")} ({formatLocalizedPriceDA(item.product.priceDA * item.quantity, locale)})
        </option>
        <option value={2}>{t("formula2Title")}</option>
        <option value={3}>
          {t("formula3Title")} ({formatLocalizedPriceDA(item.product.priceDA * item.quantity, locale)})
        </option>
      </select>
    </div>
  );

  const renderQuantityControls = (item: CartItem) => (
    <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50">
      <button
        type="button"
        onClick={() =>
          updateQuantity(
            item.product.id,
            item.quantity - 1,
            item.formula,
            item.selectedColor ?? ""
          )
        }
        aria-label="Diminuer la quantité"
        className="flex h-8 w-8 items-center justify-center text-slate-600 hover:text-[#0B1528] cursor-pointer"
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span className="min-w-7 text-center text-xs font-extrabold text-[#0B1528]">
        {item.quantity}
      </span>
      <button
        type="button"
        onClick={() =>
          updateQuantity(
            item.product.id,
            item.quantity + 1,
            item.formula,
            item.selectedColor ?? ""
          )
        }
        aria-label="Augmenter la quantité"
        className="flex h-8 w-8 items-center justify-center text-slate-600 hover:text-[#0B1528] cursor-pointer"
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );

  return (
    <div className="bg-[#F8FAFC] min-h-[75vh]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* En-tête MON PANIER */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-black tracking-tight text-[#0B1528] sm:text-3xl">
              {t("pageTitle")}
            </h1>
            {cartCount > 0 && (
              <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                {t("itemsCount", { count: cartCount })} • {activeFormulasCount}
              </span>
            )}
          </div>

          {cart.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-rose-600 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              {t("clearAll")}
            </button>
          )}
        </div>

        {cart.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center shadow-2xs">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <ShoppingBag className="h-8 w-8" />
            </div>
            <h2 className="mt-4 text-xl font-extrabold text-[#0B1528]">
              {t("emptyTitle")}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-500">
              {t("emptySubtitle")}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/promotions"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-700"
              >
                <span>{tPromo("seeAll")}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </Link>
              <Link
                href="/categories"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-[#0B1528] hover:bg-slate-50"
              >
                <span>{t("exploreCatalog")}</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            {/* Colonne Gauche : Blocs par Formule */}
            <div className="lg:col-span-8 space-y-6">
              {/* FORMULE 1 : Mes achats cash */}
              {cashItems.length > 0 && (
                <section
                  id="formule-1"
                  className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs"
                >
                  <div className="flex flex-col gap-2 bg-[#0B1528] px-5 py-4 text-white sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-3">
                      <span className="rounded-md bg-emerald-600 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white shrink-0">
                        {t("formulaBadge", { num: 1 })}
                      </span>
                      <div>
                        <h2 className="text-base font-extrabold">{t("formula1Title")}</h2>
                        <p className="text-[11px] text-slate-300">
                          {t("formula1Desc")}
                        </p>
                      </div>
                    </div>
                    <span className="self-start rounded-md border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-slate-200 sm:self-auto shrink-0">
                      {t("itemsSelected", {
                        count: cashItems.reduce((s, i) => s + i.quantity, 0),
                      })}
                    </span>
                  </div>

                  <div className="divide-y divide-slate-100 p-5">
                    {cashItems.map((item) => {
                      const lp = localizeProduct(item.product, locale);
                      return (
                        <div
                          key={`${item.product.id}-f1-${item.selectedColor ?? ""}`}
                          className="flex flex-col gap-4 py-4 first:pt-0 last:pb-0 sm:flex-row"
                        >
                          <div className="w-full sm:w-32 shrink-0 space-y-1.5">
                            <div className="aspect-[4/3] overflow-hidden rounded-xl bg-[#F4F7FA]">
                              <img
                                src={item.product.image}
                                alt={lp.name}
                                className="h-full w-full object-cover"
                              />
                            </div>
                            <span className="block text-center text-[10px] font-semibold text-slate-500">
                              {lp.highlights[0] || lp.categoryName}
                            </span>
                          </div>

                          <div className="flex-1 min-w-0 space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                {item.product.brand}
                              </span>
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                {t("inStockAlgiers")}
                              </span>
                            </div>

                            <Link
                              href={`/produits/${item.product.slug}`}
                              className="block text-sm font-extrabold text-[#0B1528] hover:text-emerald-700 sm:text-base"
                            >
                              {lp.name}
                            </Link>

                            <div className="flex flex-wrap items-center gap-2">
                              {item.selectedColor && (
                                <span className="inline-block rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                                  {t("colorLabel", { color: item.selectedColor })}
                                </span>
                              )}
                              <WarrantyBadge
                                warrantyInput={item.product}
                                locale={locale}
                                variant="rule"
                              />
                            </div>

                            <div className="grid grid-cols-1 gap-2 rounded-xl border border-slate-100 bg-slate-50 p-3 sm:grid-cols-2">
                              <div>
                                <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-400">
                                  {t("officialCatalogPrice")}
                                </span>
                                <span className="text-sm font-extrabold text-[#0B1528]">
                                  {formatLocalizedPriceDA(item.product.priceDA * item.quantity, locale)}
                                </span>
                              </div>
                              <div>
                                <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-400">
                                  {t("amountToPay")}
                                </span>
                                <span className="text-sm font-extrabold text-emerald-700">
                                  {formatLocalizedPriceDA(item.product.priceDA * item.quantity, locale)}{" "}
                                  <span className="text-[10px] font-medium text-slate-500">
                                    {t("atDeliveryPct")}
                                  </span>
                                </span>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <div className="flex flex-wrap items-center gap-3">
                                {renderQuantityControls(item)}
                                {renderFormulaSelector(item)}
                              </div>

                              <button
                                type="button"
                                onClick={() =>
                                  removeFromCart(
                                    item.product.id,
                                    item.formula,
                                    item.selectedColor ?? ""
                                  )
                                }
                                className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                {t("remove")}
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex flex-col gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        {t("cashSubtotalTitle")}
                      </span>
                      <div className="flex items-baseline gap-2">
                        <span className="text-lg font-black text-[#0B1528]">
                          {formatLocalizedPriceDA(cashTotal, locale)}
                        </span>
                        <span className="text-[11px] font-semibold text-emerald-700">
                          {t("noAdvanceRequired")}
                        </span>
                      </div>
                    </div>

                    <Link
                      href="/commander/cash"
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-emerald-700"
                    >
                      <span>{t("continueCashBtn")}</span>
                      <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                    </Link>
                  </div>
                </section>
              )}

              {/* FORMULE 2 : Mes achats avec avance */}
              {advanceItems.length > 0 && (
                <section
                  id="formule-2"
                  className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs"
                >
                  <div className="flex flex-col gap-2 bg-[#0B1528] px-5 py-4 text-white sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-3">
                      <span className="rounded-md bg-emerald-600 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white shrink-0">
                        {t("formulaBadge", { num: 2 })}
                      </span>
                      <div>
                        <h2 className="text-base font-extrabold">{t("formula2Title")}</h2>
                        <p className="text-[11px] text-slate-300">
                          {t("formula2Desc")}
                        </p>
                      </div>
                    </div>
                    <span className="self-start rounded-md border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-slate-200 sm:self-auto shrink-0">
                      {t("itemsSelected", {
                        count: advanceItems.reduce((s, i) => s + i.quantity, 0),
                      })}
                    </span>
                  </div>

                  <div className="divide-y divide-slate-100 p-5">
                    {advanceItems.map((item) => {
                      const lp = localizeProduct(item.product, locale);
                      const itemTotal = item.product.priceDA * item.quantity;
                      const deposit = computeAdvanceDeposit(item);
                      const rest = Math.max(0, itemTotal - deposit);
                      void rest;

                      return (
                        <div
                          key={`${item.product.id}-f2-${item.selectedColor ?? ""}`}
                          className="flex flex-col gap-4 py-4 first:pt-0 last:pb-0 sm:flex-row"
                        >
                          <div className="w-full sm:w-32 shrink-0 space-y-1.5">
                            <div className="aspect-[4/3] overflow-hidden rounded-xl bg-[#F4F7FA]">
                              <img
                                src={item.product.image}
                                alt={lp.name}
                                className="h-full w-full object-cover"
                              />
                            </div>
                            <span className="block text-center text-[10px] font-semibold text-slate-500">
                              {lp.highlights[0] || lp.categoryName}
                            </span>
                          </div>

                          <div className="flex-1 min-w-0 space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                {item.product.brand}
                              </span>
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                {t("immediateReservation")}
                              </span>
                            </div>

                            <Link
                              href={`/produits/${item.product.slug}`}
                              className="block text-sm font-extrabold text-[#0B1528] hover:text-emerald-700 sm:text-base"
                            >
                              {lp.name}
                            </Link>

                            <div className="flex flex-wrap items-center gap-2">
                              {item.selectedColor && (
                                <span className="inline-block rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                                  {t("colorLabel", { color: item.selectedColor })}
                                </span>
                              )}
                              <WarrantyBadge
                                warrantyInput={item.product}
                                locale={locale}
                                variant="rule"
                              />
                            </div>

                            <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                              <ShieldCheck className="h-3.5 w-3.5" />
                              {t("selectedFormulaAdvance")}
                            </span>

                            <div className="grid grid-cols-1 gap-2 rounded-xl border border-slate-100 bg-slate-50 p-3 sm:grid-cols-3">
                              <div>
                                <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-400">
                                  {t("normalTotalPrice")}
                                </span>
                                <span className="text-sm font-extrabold text-[#0B1528]">
                                  {formatLocalizedPriceDA(itemTotal, locale)}
                                </span>
                              </div>
                              <div>
                                <span className="block text-[9px] font-bold uppercase tracking-wider text-emerald-700">
                                  {t("initialAdvanceFree")}
                                </span>
                                <span className="text-sm font-extrabold text-emerald-700">
                                  {t("choiceAmount")}
                                </span>
                                <span className="block text-[10px] text-slate-500">
                                  {t("advanceMethodsShort")}
                                </span>
                              </div>
                              <div>
                                <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-400">
                                  {t("balanceDelay")}
                                </span>
                                <span className="text-sm font-extrabold text-[#0B1528]">
                                  {t("max90Days")}
                                </span>
                                <span className="block text-[10px] text-slate-500">
                                  {t("zeroInterestNoFees")}
                                </span>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <div className="flex flex-wrap items-center gap-3">
                                {renderQuantityControls(item)}
                                {renderFormulaSelector(item)}
                              </div>

                              <button
                                type="button"
                                onClick={() =>
                                  removeFromCart(
                                    item.product.id,
                                    item.formula,
                                    item.selectedColor ?? ""
                                  )
                                }
                                className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                {t("remove")}
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex flex-col gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        {t("totalWithAdvanceLabel", {
                          amount: formatLocalizedPriceDA(advanceTotal, locale),
                        })}
                      </span>
                      <div className="flex flex-wrap items-baseline gap-2">
                        <span className="text-lg font-black text-emerald-700">
                          {t("initialAdvanceChoiceTitle")}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          {t("balance3MonthsShort")}
                        </span>
                      </div>
                    </div>

                    <Link
                      href="/commander/avance"
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-emerald-700"
                    >
                      <span>{t("continueAdvanceBtn")}</span>
                      <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                    </Link>
                  </div>
                </section>
              )}

              {/* FORMULE 3 : Mes achats en facilité (3 mois sans intérêt) */}
              {installmentItems.length > 0 && (
                <section
                  id="formule-3"
                  className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs"
                >
                  <div className="flex flex-col gap-2 bg-[#0B1528] px-5 py-4 text-white sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-3">
                      <span className="rounded-md bg-emerald-600 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white shrink-0">
                        {t("formulaBadge", { num: 3 })}
                      </span>
                      <div>
                        <h2 className="text-base font-extrabold">
                          {t("formula3Title")}
                        </h2>
                        <p className="text-[11px] text-slate-300">
                          {t("formula3Desc")}
                        </p>
                      </div>
                    </div>
                    <span className="self-start rounded-md border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-slate-200 sm:self-auto shrink-0">
                      {t("itemsSelected", {
                        count: installmentItems.reduce((s, i) => s + i.quantity, 0),
                      })}
                    </span>
                  </div>

                  <div className="divide-y divide-slate-100 p-5">
                    {installmentItems.map((item) => {
                      const lp = localizeProduct(item.product, locale);
                      const itemTotal = item.product.priceDA * item.quantity;
                      return (
                        <div
                          key={`${item.product.id}-f3-${item.selectedColor ?? ""}`}
                          className="flex flex-col gap-4 py-4 first:pt-0 last:pb-0 sm:flex-row"
                        >
                          <div className="w-full sm:w-32 shrink-0 space-y-1.5">
                            <div className="aspect-[4/3] overflow-hidden rounded-xl bg-[#F4F7FA]">
                              <img
                                src={item.product.image}
                                alt={lp.name}
                                className="h-full w-full object-cover"
                              />
                            </div>
                            <span className="block text-center text-[10px] font-semibold text-slate-500">
                              {lp.highlights[0] || lp.categoryName}
                            </span>
                          </div>

                          <div className="flex-1 min-w-0 space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                {item.product.brand}
                              </span>
                            </div>

                            <Link
                              href={`/produits/${item.product.slug}`}
                              className="block text-sm font-extrabold text-[#0B1528] hover:text-emerald-700 sm:text-base"
                            >
                              {lp.name}
                            </Link>

                            <div className="flex flex-wrap items-center gap-2">
                              {item.selectedColor && (
                                <span className="inline-block rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                                  {t("colorLabel", { color: item.selectedColor })}
                                </span>
                              )}
                              <WarrantyBadge
                                warrantyInput={item.product}
                                locale={locale}
                                variant="rule"
                              />
                            </div>

                            <span className="inline-flex items-center gap-1.5 rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[11px] font-bold text-indigo-700">
                              {t("selectedFormulaFacilite")}
                            </span>

                            <div className="rounded-xl border border-indigo-100 bg-indigo-50/40 p-3 space-y-2.5">
                              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                <div>
                                  <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-400">
                                    {t("normalCatalogPrice")}
                                  </span>
                                  <span className="text-sm font-extrabold text-[#0B1528]">
                                    {formatLocalizedPriceDA(itemTotal, locale)}
                                  </span>
                                </div>
                                <div className="sm:text-end">
                                  <span className="block text-[9px] font-bold uppercase tracking-wider text-indigo-700">
                                    {t("lockDuration")}
                                  </span>
                                  <span className="text-sm font-extrabold text-[#0B1528]">
                                    {t("max90Days")}
                                  </span>
                                </div>
                              </div>

                              <div className="border-t border-indigo-100 pt-2 text-[10px] text-slate-600">
                                <span className="flex items-start gap-1.5">
                                  <Calendar className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600" />
                                  {t("warehouseAvailability")}
                                </span>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <div className="flex flex-wrap items-center gap-3">
                                {renderQuantityControls(item)}
                                {renderFormulaSelector(item)}
                              </div>

                              <button
                                type="button"
                                onClick={() =>
                                  removeFromCart(
                                    item.product.id,
                                    item.formula,
                                    item.selectedColor ?? ""
                                  )
                                }
                                className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                {t("remove")}
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex flex-col gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        {t("totalFaciliteTitle")}
                      </span>
                      <div className="flex items-baseline gap-2">
                        <span className="text-lg font-black text-[#0B1528]">
                          {formatLocalizedPriceDA(installmentTotal, locale)}
                        </span>
                        <span className="text-[11px] font-semibold text-emerald-700">
                          {t("zeroInterestNormalPrice")}
                        </span>
                      </div>
                    </div>

                    <Link
                      href="/commander/facilite"
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B1528] px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-slate-800"
                    >
                      <span>{t("continueFaciliteBtn")}</span>
                      <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                    </Link>
                  </div>
                </section>
              )}
            </div>

            {/* Colonne Droite : Récapitulatif global */}
            <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-28">
              <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <ClipboardList className="h-4.5 w-4.5 text-emerald-600" />
                    <h2 className="text-base font-extrabold text-[#0B1528]">
                      {t("globalSummaryTitle")}
                    </h2>
                  </div>
                  <span className="rounded-md bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700">
                    {t("itemsCount", { count: cartCount })}
                  </span>
                </div>

                {/* Encadré d'explication */}
                <div className="flex items-start gap-2.5 rounded-xl bg-slate-50 border border-slate-100 p-3 text-[11px] leading-relaxed text-slate-600">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                  <p>
                    {t("consolidatedNote")}
                  </p>
                </div>

                {/* Sous-totaux par formule */}
                <div className="space-y-3 text-xs border-b border-slate-100 pb-4">
                  {cashItems.length > 0 && (
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-bold text-[#0B1528]">
                          {t("cashSubtotalLine", {
                            count: cashItems.reduce((s, i) => s + i.quantity, 0),
                          })}
                        </span>
                        <span className="block text-[10px] text-slate-500">
                          {t("cashSummarySub")}
                        </span>
                      </div>
                      <span className="font-extrabold text-[#0B1528] shrink-0">
                        {formatLocalizedPriceDA(cashTotal, locale)}
                      </span>
                    </div>
                  )}

                  {advanceItems.length > 0 && (
                    <div className="space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-bold text-[#0B1528]">
                          {t("advanceSubtotalLine", {
                            count: advanceItems.reduce((s, i) => s + i.quantity, 0),
                          })}
                        </span>
                        <span className="font-extrabold text-[#0B1528] shrink-0">
                          {formatLocalizedPriceDA(advanceTotal, locale)}
                        </span>
                      </div>
                      <div className="flex justify-between ps-2 text-[11px] text-emerald-700 font-semibold">
                        <span>{t("depositLineLabel")}</span>
                        <span>{formatLocalizedPriceDA(advanceDepositTotal, locale)}</span>
                      </div>
                      <div className="flex justify-between ps-2 text-[11px] text-slate-500">
                        <span>{t("restLineLabel")}</span>
                        <span>{formatLocalizedPriceDA(advanceRestTotal, locale)}</span>
                      </div>
                    </div>
                  )}

                  {installmentItems.length > 0 && (
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-bold text-[#0B1528]">
                          {t("faciliteSubtotalLine", {
                            count: installmentItems.reduce((s, i) => s + i.quantity, 0),
                          })}
                        </span>
                        <span className="block text-[10px] text-slate-500">
                          {t("faciliteSummarySub")}
                        </span>
                      </div>
                      <span className="font-extrabold text-[#0B1528] shrink-0">
                        {formatLocalizedPriceDA(installmentTotal, locale)}
                      </span>
                    </div>
                  )}
                </div>

                {/* Valeur globale */}
                <div>
                  <div className="flex items-baseline justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      {t("globalValueTitle")}
                    </span>
                    <span className="text-2xl font-black tracking-tight text-[#0B1528]">
                      {formatLocalizedPriceDA(cartTotalDA, locale)}
                    </span>
                  </div>
                  <p className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {t("priceGuaranteedNoExtra")}
                  </p>
                </div>

                {/* Accès rapide aux étapes */}
                <div>
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                    {t("quickJumpSteps")}
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      disabled={cashItems.length === 0}
                      onClick={() => scrollToFormula("formule-1")}
                      className="rounded-lg border border-emerald-200 bg-emerald-50 py-1.5 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100 disabled:opacity-40 cursor-pointer"
                    >
                      {t("step1Short")}
                    </button>
                    <button
                      type="button"
                      disabled={advanceItems.length === 0}
                      onClick={() => scrollToFormula("formule-2")}
                      className="rounded-lg border border-emerald-200 bg-emerald-50 py-1.5 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100 disabled:opacity-40 cursor-pointer"
                    >
                      {t("step2Short")}
                    </button>
                    <button
                      type="button"
                      disabled={installmentItems.length === 0}
                      onClick={() => scrollToFormula("formule-3")}
                      className="rounded-lg border border-indigo-200 bg-indigo-50 py-1.5 text-[11px] font-bold text-indigo-700 hover:bg-indigo-100 disabled:opacity-40 cursor-pointer"
                    >
                      {t("step3Short")}
                    </button>
                  </div>
                </div>

                {/* Points de réassurance */}
                <ul className="space-y-2 border-t border-slate-100 pt-4 text-[11px] text-slate-600">
                  <li className="flex items-start gap-2">
                    <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span>{t("reassuranceWarranty")}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Truck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span>{t("reassuranceUnpack")}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span dir="ltr">{t("reassuranceAdvisors")}</span>
                  </li>
                </ul>

                <a
                  href={buildOrderHelpWhatsAppUrl({
                    locale,
                    stage: "cart",
                    items: cart.map((item) => ({
                      name: localizeProduct(item.product, locale).name,
                      quantity: item.quantity,
                    })),
                    totalLabel: formatLocalizedPriceDA(cartTotalDA, locale),
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#25D366]/45 bg-[#25D366]/[0.08] px-3.5 py-2.5 text-center text-xs font-bold text-[#0B1528] transition-colors hover:border-[#25D366] hover:bg-[#25D366]/15"
                >
                  <WhatsAppIcon className="h-4.5 w-4.5 shrink-0 text-[#25D366]" />
                  <span>{tCommon("orderHelpWhatsappCta")}</span>
                </a>
              </div>

              {/* Carte Expédition assurée 58 Wilayas */}
              <div className="flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-white p-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <ShieldCheck className="h-4.5 w-4.5" />
                </span>
                <div>
                  <h3 className="text-xs font-extrabold text-[#0B1528]">
                    {t("insuredShippingTitle")}
                  </h3>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                    {t("insuredShippingDesc")}
                  </p>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>

      {/* Modale de finalisation réelle de commande par formule */}
      {checkoutFormula && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={t("modalAriaLabel")}
        >
          <div
            className="fixed inset-0 bg-slate-900/55 backdrop-blur-xs"
            onClick={() => setCheckoutFormula(null)}
          />
          <div className="relative z-10 w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setCheckoutFormula(null)}
              aria-label={t("close")}
              className="absolute end-4 top-4 rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            {orderSubmitted ? (
              <div className="py-6 text-center space-y-3">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-extrabold text-[#0B1528]">
                  {t("modalSuccessTitle")}
                </h3>
                <p className="text-sm text-slate-600">
                  {t("modalSuccessDesc", {
                    name: customerName,
                    phone: customerPhone,
                    wilaya: customerWilaya,
                  })}
                </p>
                <button
                  type="button"
                  onClick={() => setCheckoutFormula(null)}
                  className="mt-4 rounded-xl bg-emerald-600 px-6 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
                >
                  {t("close")}
                </button>
              </div>
            ) : (
              <form onSubmit={handleConfirmOrder} className="space-y-4">
                <div>
                  <span className="rounded-md bg-emerald-600 px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-white">
                    {t("formulaBadge", { num: checkoutFormula })}
                  </span>
                  <h3 className="mt-2 text-lg font-extrabold text-[#0B1528]">
                    {checkoutFormula === 1
                      ? t("modalCashTitle")
                      : checkoutFormula === 2
                      ? t("modalAdvanceTitle")
                      : t("modalFaciliteTitle")}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {t("modalAmountLabel")}{" "}
                    <strong className="text-[#0B1528]">
                      {formatLocalizedPriceDA(
                        checkoutFormula === 1
                          ? cashTotal
                          : checkoutFormula === 2
                          ? advanceDepositTotal
                          : installmentTotal,
                        locale
                      )}
                    </strong>
                  </p>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {t("modalNameLabel")}
                    </label>
                    <input
                      required
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder={t("modalNamePlaceholder")}
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {t("modalPhoneLabel")}
                      </label>
                      <input
                        required
                        type="tel"
                        dir="ltr"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="0550 00 00 00"
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {t("modalWilayaLabel")}
                      </label>
                      <select
                        value={customerWilaya}
                        onChange={(e) => setCustomerWilaya(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                      >
                        <option>16 - Alger</option>
                        <option>31 - Oran</option>
                        <option>25 - Constantine</option>
                        <option>09 - Blida</option>
                        <option>19 - Sétif</option>
                        <option>23 - Annaba</option>
                        <option>06 - Béjaïa</option>
                        <option>15 - Tizi Ouzou</option>
                        <option>{t("otherWilaya")}</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {t("modalAddressLabel")}
                    </label>
                    <input
                      required
                      type="text"
                      value={customerAddress}
                      onChange={(e) => setCustomerAddress(e.target.value)}
                      placeholder={t("modalAddressPlaceholder")}
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white hover:bg-emerald-700 cursor-pointer"
                >
                  {t("modalConfirmBtn")}
                </button>

                <a
                  href={buildOrderHelpWhatsAppUrl({
                    locale,
                    stage:
                      checkoutFormula === 1
                        ? "checkout_cash"
                        : checkoutFormula === 2
                          ? "checkout_advance"
                          : "checkout_facilite",
                    items: (
                      checkoutFormula === 1
                        ? cashItems
                        : checkoutFormula === 2
                          ? advanceItems
                          : installmentItems
                    ).map((item) => ({
                      name: localizeProduct(item.product, locale).name,
                      quantity: item.quantity,
                    })),
                    totalLabel: formatLocalizedPriceDA(
                      checkoutFormula === 1
                        ? cashTotal
                        : checkoutFormula === 2
                          ? advanceDepositTotal
                          : installmentTotal,
                      locale
                    ),
                    wilaya: customerWilaya,
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#25D366]/45 bg-[#25D366]/[0.08] px-3 py-2.5 text-center text-xs font-bold text-[#0B1528] transition-colors hover:border-[#25D366] hover:bg-[#25D366]/15"
                >
                  <WhatsAppIcon className="h-4 w-4 shrink-0 text-[#25D366]" />
                  <span>{tCommon("orderHelpWhatsappCta")}</span>
                </a>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

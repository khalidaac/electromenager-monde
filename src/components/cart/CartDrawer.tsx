"use client";

import React, { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Minus, Plus, ShoppingBag, Trash2, X, Truck, ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { useStore } from "@/context/StoreContext";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { formatLocalizedPriceDA, localizeProduct } from "@/lib/i18n/localize";
import { buildOrderHelpWhatsAppUrl } from "@/lib/whatsapp";

export function CartDrawer() {
  const t = useTranslations("Cart");
  const tCommon = useTranslations("Common");
  const tPromo = useTranslations("Promotions");
  const locale = useLocale() as AppLocale;

  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    clearCart,
    cartCount,
    cartTotalDA,
  } = useStore();

  const [paymentMode, setPaymentMode] = useState<"normal" | "installment">("normal");

  if (!isCartOpen) return null;

  const estimatedMonthly = Math.round(cartTotalDA / 3);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={t("drawerTitle")}
    >
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity"
        onClick={() => setIsCartOpen(false)}
      />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#0B1528]">{t("drawerTitle")}</h2>
              <p className="text-xs text-slate-500">
                {t("itemsCount", { count: cartCount })}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label={tCommon("close")}
            className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Liste articles */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <ShoppingBag className="h-8 w-8" />
              </div>
              <p className="text-base font-bold text-slate-800">{t("emptyTitle")}</p>
              <p className="mt-1.5 max-w-xs text-sm text-slate-500">
                {t("emptySubtitle")}
              </p>
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  document.getElementById("promotions")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="mt-6 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 cursor-pointer"
              >
                {tPromo("seeAll")}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {cart.map(({ product, quantity, formula, selectedColor }) => {
                const locProd = localizeProduct(product, locale);
                return (
                  <div
                    key={`${product.id}-${formula}-${selectedColor ?? ""}`}
                    className="flex gap-3.5 rounded-2xl border border-slate-200 bg-white p-3"
                  >
                    <img
                      src={product.image}
                      alt={locProd.name}
                      className="h-20 w-24 shrink-0 rounded-xl bg-slate-100 object-cover"
                    />
                    <div className="flex flex-1 flex-col justify-between min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">
                            {product.brand} • {t("itemsCount", { count: quantity })}
                            {selectedColor ? ` • ${selectedColor}` : ""}
                          </span>
                          <h3 className="truncate text-sm font-semibold text-slate-800">
                            {locProd.name}
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            removeFromCart(product.id, formula, selectedColor ?? "")
                          }
                          aria-label={t("remove")}
                          className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-2 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                product.id,
                                quantity - 1,
                                formula,
                                selectedColor ?? ""
                              )
                            }
                            aria-label="-"
                            className="p-1.5 text-slate-600 hover:text-slate-900 cursor-pointer"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-7 text-center text-xs font-bold text-slate-800">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                product.id,
                                quantity + 1,
                                formula,
                                selectedColor ?? ""
                              )
                            }
                            aria-label="+"
                            className="p-1.5 text-slate-600 hover:text-slate-900 cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <span className="ltr-keep text-sm font-extrabold text-[#0B1528]">
                          {formatLocalizedPriceDA(product.priceDA * quantity, locale)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={clearCart}
                  className="text-xs font-medium text-slate-400 hover:text-rose-600 cursor-pointer"
                >
                  {t("clearAll")}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer Résumé */}
        {cart.length > 0 && (
          <div className="border-t border-slate-200 bg-slate-50 p-5 space-y-4">
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-200/70 p-1">
              <button
                type="button"
                onClick={() => setPaymentMode("normal")}
                className={`rounded-lg py-2 text-xs font-semibold transition-all cursor-pointer ${
                  paymentMode === "normal"
                    ? "bg-white text-[#0B1528] shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {t("proceedFormula1")}
              </button>
              <button
                type="button"
                onClick={() => setPaymentMode("installment")}
                className={`rounded-lg py-2 text-xs font-semibold transition-all cursor-pointer ${
                  paymentMode === "installment"
                    ? "bg-[#0B1528] text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {t("proceedFormula3")}
              </button>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-sm text-slate-600">
                <span>{t("subtotal")}</span>
                <span className="ltr-keep font-semibold text-slate-900">
                  {formatLocalizedPriceDA(cartTotalDA, locale)}
                </span>
              </div>
              {paymentMode === "installment" && (
                <div className="flex items-center justify-between text-xs text-emerald-700 font-semibold">
                  <span>{t("formula3Title")}</span>
                  <span className="ltr-keep">
                    {formatLocalizedPriceDA(estimatedMonthly, locale)}
                    {tCommon("perMonth")}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <Truck className="h-3.5 w-3.5 text-emerald-600" />
                  {tCommon("wilayas58")}
                </span>
              </div>
            </div>

            <Link
              href="/panier"
              onClick={() => setIsCartOpen(false)}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-3 text-xs font-bold text-white transition-colors hover:bg-emerald-700"
            >
              <span>{t("pageTitle")}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>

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
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#25D366]/45 bg-[#25D366]/[0.08] px-3 py-2.5 text-center text-[11px] font-bold text-[#0B1528] transition-colors hover:border-[#25D366] hover:bg-[#25D366]/15"
            >
              <WhatsAppIcon className="h-4 w-4 shrink-0 text-[#25D366]" />
              <span>{tCommon("orderHelpWhatsappCta")}</span>
            </a>
          </div>
        )}
      </aside>
    </div>
  );
}

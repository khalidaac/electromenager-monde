"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  ArrowLeftRight,
  ArrowRight,
  Banknote,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  Headphones,
  Landmark,
  Lock,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  ShieldCheck,
  ShoppingBag,
  Truck,
  User,
  Wallet,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { useStore } from "@/context/StoreContext";
import { BARIDIMOB_OFFICIAL_ACCOUNT, formatWilayaShort } from "@/data/wilayas";
import {
  type ConfirmedOrderRecord,
  loadConfirmedOrder,
} from "@/data/orderConfirmation";
import {
  buildConfirmedFallbackView,
  type TrackedOrderView,
} from "@/data/orderTracking";
import { OrderTrackerTimeline } from "@/components/orders/OrderTrackerTimeline";
import { WarrantyBadge } from "@/components/ui/WarrantyBadge";
import { convertDAToEUR } from "@/data/currency";
import {
  formatLocalizedEUR,
  formatLocalizedPriceDA,
  getLocalizedPaymentMethodLabel,
  localizeProduct,
  localizeWilaya,
} from "@/lib/i18n/localize";

function buildWhatsAppOrderUrl(order: ConfirmedOrderRecord, locale: AppLocale): string {
  const itemsText = order.items
    .map((item) => {
      const lp = localizeProduct(item.product, locale);
      return `- ${lp.name}${item.selectedColor ? ` [${item.selectedColor}]` : ""} (x${item.quantity}) : ${formatLocalizedPriceDA(item.product.priceDA * item.quantity, locale)}`;
    })
    .join("\n");

  const eurSuffix =
    order.currency === "EUR"
      ? ` / ${order.totalEUR !== undefined ? formatLocalizedEUR(order.totalEUR, locale) : formatLocalizedEUR(convertDAToEUR(order.totalDA), locale)}`
      : "";

  const methodLabel = getLocalizedPaymentMethodLabel(
    order.formula === 1 ? (order.cashPaymentMethod ?? "cod") : (order.advancePaymentMethod ?? "baridimob"),
    locale
  );

  let message: string;
  if (order.formula === 3) {
    message = [
      `Bonjour Électroménager Monde,`,
      `Ma commande en Facilité 3 mois est confirmée (${order.reference}) :`,
      `• Client : ${order.fullName} (${order.phone})`,
      `• Ville / Wilaya : ${order.commune}, ${formatWilayaShort(localizeWilaya(order.wilaya, locale))}`,
      `• Total : ${formatLocalizedPriceDA(order.totalDA, locale)}${eurSuffix} (0%)`,
      order.dueDateLabel ? `• Échéance max (90j) : ${order.dueDateLabel}` : "",
      itemsText,
    ]
      .filter(Boolean)
      .join("\n");
  } else if (order.formula === 2) {
    const advEur =
      order.currency === "EUR"
        ? ` / ${order.advanceEUR !== undefined ? formatLocalizedEUR(order.advanceEUR, locale) : formatLocalizedEUR(convertDAToEUR(order.advanceDA ?? 0), locale)}`
        : "";
    message = [
      `Bonjour Électroménager Monde,`,
      `Commande avec Avance n° ${order.reference}.`,
      `• Client : ${order.fullName} (${order.phone})`,
      `• Avance (${methodLabel}) : ${formatLocalizedPriceDA(order.advanceDA ?? 0, locale)}${advEur}`,
      `• Reste : ${formatLocalizedPriceDA(order.restDA ?? 0, locale)}`,
      `• Total : ${formatLocalizedPriceDA(order.totalDA, locale)}${eurSuffix}`,
    ].join("\n");
  } else {
    message = [
      `Bonjour Électroménager Monde,`,
      `Commande Cash n° ${order.reference} (${formatLocalizedPriceDA(order.totalDA, locale)}${eurSuffix}).`,
      `• Mode : ${methodLabel}`,
      `• Client : ${order.fullName} (${order.phone})`,
    ].join("\n");
  }

  return `${BARIDIMOB_OFFICIAL_ACCOUNT.whatsappHref}?text=${encodeURIComponent(message)}`;
}

function BaridiMobPayerSummary({
  payer,
}: {
  payer?: ConfirmedOrderRecord["baridimobPayer"];
}) {
  const t = useTranslations("Confirmation");
  if (!payer) return null;
  return (
    <div className="rounded-lg border border-slate-200/80 bg-white p-2.5 text-[11px] text-slate-600 space-y-1">
      <p>
        {t("senderAccountLabel")} <strong className="font-mono text-[#0B1528]" dir="ltr">{payer.senderRip}</strong>
      </p>
      <p>
        {t("holderLabel")} <strong className="text-[#0B1528]">{payer.senderAccountName}</strong> (
        <span dir="ltr">{payer.senderPhone}</span>)
      </p>
      {payer.transactionRef && (
        <p>
          {t("txOpRefLabel")} <strong className="text-[#0B1528]" dir="ltr">{payer.transactionRef}</strong>
        </p>
      )}
    </div>
  );
}

export function OrderConfirmationClient() {
  const { cart } = useStore();
  const locale = useLocale() as AppLocale;
  const t = useTranslations("Confirmation");
  const [order, setOrder] = useState<ConfirmedOrderRecord | null>(null);
  const [liveTrackedOrder, setLiveTrackedOrder] = useState<TrackedOrderView | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [copiedRef, setCopiedRef] = useState(false);

  useEffect(() => {
    const loaded = loadConfirmedOrder();
    setOrder(loaded);
    setHydrated(true);
    if (loaded?.reference) {
      setLiveTrackedOrder(buildConfirmedFallbackView(loaded));
      const phoneQuery = loaded.phone ? `&phone=${encodeURIComponent(loaded.phone)}` : "";
      fetch(`/api/orders/track?ref=${encodeURIComponent(loaded.reference)}${phoneQuery}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data: { orders?: TrackedOrderView[] } | null) => {
          const found = data?.orders?.find(
            (o) => o.reference.toUpperCase() === loaded.reference.toUpperCase()
          );
          if (found) setLiveTrackedOrder(found);
        })
        .catch(() => {});
    }
  }, []);

  const remainingCartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const handleCopyReference = async () => {
    if (!order) return;
    try {
      await navigator.clipboard.writeText(order.reference);
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 2200);
    } catch {
      setCopiedRef(false);
    }
  };

  if (!hydrated) {
    return (
      <div className="bg-[#F8FAFC] py-20">
        <div className="mx-auto max-w-6xl px-4 text-center text-sm text-slate-500">
          {t("loadingConfirmation")}
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="bg-[#F8FAFC] min-h-[70vh] py-16">
        <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-2xs space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <ShoppingBag className="h-7 w-7" />
          </div>
          <h1 className="text-xl font-extrabold text-[#0B1528]">
            {t("noRecentTitle")}
          </h1>
          <p className="text-sm text-slate-500">
            {t("noRecentBody")}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/panier"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
            >
              <span>{t("viewCart")}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
            <Link
              href="/categories"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-bold text-[#0B1528] hover:bg-slate-50"
            >
              <span>{t("discoverProducts")}</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const totalPieces = order.items.reduce((sum, i) => sum + i.quantity, 0);
  const wilayaShort = formatWilayaShort(localizeWilaya(order.wilaya, locale));
  const whatsAppOrderUrl = buildWhatsAppOrderUrl(order, locale);

  const isEur = order.currency === "EUR";
  const formatDA = (amountDA: number) => formatLocalizedPriceDA(amountDA, locale);
  const formatEURVal = (amountDA: number, explicitEUR?: number) =>
    explicitEUR !== undefined
      ? formatLocalizedEUR(explicitEUR, locale)
      : formatLocalizedEUR(convertDAToEUR(amountDA), locale);
  const formatDisplayAmount = (amountDA: number, explicitEUR?: number) =>
    isEur ? `${formatEURVal(amountDA, explicitEUR)} (≈ ${formatDA(amountDA)})` : formatDA(amountDA);

  const formulaConfig = {
    1: {
      badge: t("f1Badge"),
      title: t("f1Title", { name: order.fullName }),
      subtitle:
        order.cashPaymentMethod === "baridimob" ||
        order.cashPaymentMethod === "edahabia" ||
        order.cashPaymentMethod === "visa" ||
        order.cashPaymentMethod === "paypal"
          ? t("f1SubPrepaid", { method: getLocalizedPaymentMethodLabel(order.cashPaymentMethod, locale) })
          : t("f1SubCod"),
      articlesStatus: t("f1ArticlesStatus"),
      subtotalLabel: t("f1Subtotal"),
      deliveryCardTitle: t("f1DeliveryTitle"),
      deliveryPill: t("f1DeliveryPill"),
      netTitle: isEur ? t("f1NetTitleEur") : t("f1NetTitleDa"),
      netSub: t("f1NetSub"),
      netAmount: order.totalDA,
      netAmountEUR: order.totalEUR,
      paymentCardTitle: t("f1PayCardTitle"),
    },
    2: {
      badge: t("f2Badge"),
      title: t("f2Title", { name: order.fullName }),
      subtitle: t("f2Sub", {
        method: getLocalizedPaymentMethodLabel(order.advancePaymentMethod ?? "baridimob", locale),
        due: order.dueDateLabel ? ` (${order.dueDateLabel})` : "",
      }),
      articlesStatus: t("f2ArticlesStatus"),
      subtotalLabel: t("f2Subtotal"),
      deliveryCardTitle: t("f1DeliveryTitle"),
      deliveryPill: t("f2DeliveryPill"),
      netTitle: isEur ? t("f2NetTitleEur") : t("f2NetTitleDa"),
      netSub: t("f2NetSub", {
        total: formatDisplayAmount(order.totalDA, order.totalEUR),
        rest: formatDisplayAmount(order.restDA ?? 0, order.restEUR),
      }),
      netAmount: order.advanceDA ?? order.totalDA,
      netAmountEUR: order.advanceEUR,
      paymentCardTitle: t("f2PayCardTitle"),
    },
    3: {
      badge: t("f3Badge"),
      title: t("f3Title", { name: order.fullName }),
      subtitle: t("f3Sub"),
      articlesStatus: t("f3ArticlesStatus"),
      subtotalLabel: t("f3Subtotal"),
      deliveryCardTitle: t("f3DeliveryTitle"),
      deliveryPill: t("f3DeliveryPill"),
      netTitle: t("f3NetTitle"),
      netSub: t("f3NetSub", {
        currency: isEur ? "€" : locale === "ar" ? "دج" : locale === "en" ? "DZD" : "DA",
        due: order.dueDateLabel ? t("f3DueSuffix", { date: order.dueDateLabel }) : "",
      }),
      netAmount: order.totalDA,
      netAmountEUR: order.totalEUR,
      paymentCardTitle: t("f3PayCardTitle"),
    },
  }[order.formula];

  const advancePercent =
    order.formula === 2 && order.totalDA > 0
      ? Math.round(((order.advanceDA ?? 0) / order.totalDA) * 1000) / 10
      : 0;

  return (
    <div className="bg-[#F8FAFC] min-h-[75vh] py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-8">
        {/* En-tête de confirmation centré */}
        <div className="flex flex-col items-center text-center space-y-4">
          <div className="rounded-2xl bg-emerald-100/80 p-2">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#0B7A4B] text-white shadow-sm">
              <Check className="h-6 w-6 stroke-[3]" />
            </div>
          </div>

          <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">
            {formulaConfig.badge}
          </span>

          <h1 className="max-w-2xl text-2xl font-black tracking-tight text-[#0B1528] sm:text-3xl">
            {formulaConfig.title}
          </h1>

          <p className="max-w-2xl text-xs leading-relaxed text-slate-600 sm:text-sm">
            {formulaConfig.subtitle}
          </p>

          <div className="inline-flex flex-wrap items-center justify-center gap-2.5 rounded-full border border-slate-200 bg-white px-4 py-1.5 shadow-2xs">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              {t("orderNumberChip")}
            </span>
            <span className="font-mono text-xs font-extrabold text-[#0B1528] sm:text-sm" dir="ltr">
              {order.reference}
            </span>
            <button
              type="button"
              onClick={handleCopyReference}
              className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100 cursor-pointer"
            >
              {copiedRef ? (
                <>
                  <Check className="h-3 w-3" />
                  <span>{t("copied")}</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  <span>{t("copy")}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Suivi en direct de la commande */}
        <OrderTrackerTimeline
          order={liveTrackedOrder ?? buildConfirmedFallbackView(order)}
          compact
          showFullPageLink
        />

        {/* Grille principale 2 colonnes */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Colonne Gauche : Articles commandés & Coordonnées */}
          <div className="lg:col-span-8 space-y-6">
            {/* Carte 1 : ARTICLES COMMANDÉS */}
            <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
                <div className="flex items-center gap-2">
                  <Package className="h-4 w-4 text-emerald-600" />
                  <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#0B1528]">
                    {t("orderedItemsTitle", { count: totalPieces })}
                  </h2>
                </div>
                <span className="text-xs font-bold text-emerald-700">
                  {formulaConfig.articlesStatus}
                </span>
              </div>

              <div className="space-y-3.5 p-5">
                {order.items.map((item) => {
                  const lp = localizeProduct(item.product, locale);
                  return (
                    <article
                      key={`${item.product.id}-${item.formula}-${item.selectedColor ?? ""}`}
                      className="flex flex-col gap-4 rounded-xl border border-slate-100 bg-[#FAFBFD] p-4 sm:flex-row sm:items-center"
                    >
                      <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-slate-100 bg-white">
                        <img
                          src={item.product.image}
                          alt={lp.name}
                          className="h-full w-full object-cover"
                        />
                      </div>

                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            {item.product.brand}
                          </span>
                          <WarrantyBadge
                            warrantyInput={item.product}
                            locale={locale}
                            variant="rule"
                          />
                        </div>

                        <Link
                          href={`/produits/${item.product.slug}`}
                          className="block text-sm font-extrabold text-[#0B1528] hover:text-emerald-700 sm:text-base"
                        >
                          {lp.name}
                        </Link>

                        <p className="font-mono text-[11px] text-slate-400" dir="ltr">
                          {t("factoryRef", { ref: item.product.id.toUpperCase() })}
                          {item.selectedColor ? t("colorTag", { color: item.selectedColor }) : ""}
                        </p>

                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          {lp.highlights.slice(0, 3).map((tag) => (
                            <span
                              key={tag}
                              className="rounded border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-medium text-slate-600"
                            >
                              {tag}
                            </span>
                          ))}
                          <span className="rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                            {t("sealedFactory")}
                          </span>
                        </div>
                      </div>

                      <div className="shrink-0 sm:text-end">
                        <span className="block text-lg font-black text-[#0B1528]">
                          {formatDA(item.product.priceDA * item.quantity)}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {t("qtyUnits", { count: item.quantity })}
                        </span>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Détail financier spécifique à la formule */}
              <div className="border-t border-slate-100 px-5 pb-5 pt-4 space-y-4">
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">{formulaConfig.subtotalLabel}</span>
                    <span className="font-extrabold text-[#0B1528]">
                      {formatDA(order.totalDA)}
                    </span>
                  </div>

                  {order.formula === 2 && (
                    <>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-500">
                          {t("advancePaidPct", {
                            method: getLocalizedPaymentMethodLabel(order.advancePaymentMethod ?? "baridimob", locale),
                            pct: advancePercent,
                          })}
                        </span>
                        <span className="font-extrabold text-emerald-700">
                          {formatDA(order.advanceDA ?? 0)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-500">
                          {t("restDue3m", {
                            due: order.dueDateLabel ? t("dueSuffix", { date: order.dueDateLabel }) : "",
                          })}
                        </span>
                        <span className="font-extrabold text-[#0B1528]">
                          {formatDA(order.restDA ?? 0)}
                        </span>
                      </div>
                    </>
                  )}

                  {order.formula === 3 && (
                    <>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-500">{t("dueTodayLabel")}</span>
                        <span className="font-extrabold text-emerald-700">{t("zeroDA")}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-500">
                          {t("fileFeeLabel")}
                        </span>
                        <span className="font-extrabold text-emerald-700">{t("zeroInterestDA")}</span>
                      </div>
                    </>
                  )}

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">
                      {t("shippingFeeLabel")}
                    </span>
                    <span className="font-extrabold text-emerald-700">{t("freeOfferCaps")}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">
                      {t("unpackTestFeeLabel")}
                    </span>
                    <span className="font-extrabold text-emerald-700">{t("includedFreeCaps")}</span>
                  </div>
                </div>

                <div className="flex flex-col gap-3 rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <span className="block text-xs font-extrabold uppercase tracking-wider text-[#0B1528]">
                      {formulaConfig.netTitle}
                    </span>
                    <span className="mt-0.5 block text-[11px] text-slate-500">
                      {formulaConfig.netSub}
                    </span>
                  </div>
                  <div className="sm:text-end shrink-0">
                    <span className="block text-2xl font-black tracking-tight text-emerald-700 sm:text-3xl">
                      {isEur
                        ? formatEURVal(formulaConfig.netAmount, formulaConfig.netAmountEUR)
                        : formatDA(formulaConfig.netAmount)}
                    </span>
                    {isEur && (
                      <span className="block text-xs font-bold text-slate-600">
                        ≈ {formatDA(formulaConfig.netAmount)}
                      </span>
                    )}
                    <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-400">
                      {t("ttcWarrantyCaps")}
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* Carte 2 : Coordonnées & Livraison */}
            <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-emerald-600" />
                  <h2 className="text-base font-extrabold text-[#0B1528]">
                    {formulaConfig.deliveryCardTitle}
                  </h2>
                </div>
                <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-semibold text-slate-600">
                  {formulaConfig.deliveryPill}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200/70 bg-slate-50/80 p-4 space-y-1.5">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {t("recipient")}
                  </span>
                  <p className="flex items-center gap-1.5 text-sm font-extrabold text-[#0B1528]">
                    <User className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span>{order.fullName}</span>
                  </p>
                  <p className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#0B1528]">
                    <Phone className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    <span dir="ltr">{order.phone}</span>
                    <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                      {t("reachable")}
                    </span>
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200/70 bg-slate-50/80 p-4 space-y-1.5">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {t("destination58")}
                  </span>
                  <p className="flex items-center gap-1.5 text-sm font-extrabold text-[#0B1528]">
                    <MapPin className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    <span>
                      {order.commune}, {wilayaShort}
                    </span>
                  </p>
                  <p className="text-xs text-slate-600">{order.address}</p>
                  {order.instructions && (
                    <p className="text-[11px] italic text-slate-500">
                      {t("notePrefix", { note: order.instructions })}
                    </p>
                  )}
                </div>
              </div>

              {order.formula === 3 ? (
                <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200/80 bg-emerald-50/70 p-4 text-xs leading-relaxed text-slate-700">
                  <Lock className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <div>
                    <p className="font-extrabold text-[#0B1528]">
                      {t("warehouseTitleF3")}
                    </p>
                    <p className="mt-0.5 text-slate-600">
                      {t("warehouseDescF3")}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200/80 bg-emerald-50/70 p-4 text-xs leading-relaxed text-slate-700">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <div>
                    <p className="font-extrabold text-[#0B1528]">
                      {t("unpackProtocolTitle")}
                    </p>
                    <p className="mt-0.5 text-slate-600">
                      {t("unpackProtocolDesc")}
                    </p>
                  </div>
                </div>
              )}
            </section>
          </div>

          {/* Colonne Droite : Mode de règlement spécifique + Assistance Directe */}
          <aside className="lg:col-span-4 space-y-5">
            {/* Carte 1 : Mode de règlement différent pour chaque formule */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs space-y-4">
              <div className="flex items-center gap-2 text-sm font-extrabold text-[#0B1528]">
                <Wallet className="h-4 w-4 text-emerald-600" />
                <h2>{formulaConfig.paymentCardTitle}</h2>
              </div>

              {/* FORMULE 1 : CASH COD */}
              {order.formula === 1 &&
                (!order.cashPaymentMethod || order.cashPaymentMethod === "cod") && (
                <>
                  <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600 text-white">
                          <Banknote className="h-4 w-4" />
                        </span>
                        <span className="text-xs font-extrabold text-[#0B1528]">
                          {t("codTitle")}
                        </span>
                      </div>
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    </div>
                    <p className="text-[11px] leading-relaxed text-slate-600">
                      {t("codDesc", { amount: formatDA(order.totalDA) })}
                    </p>
                    <p className="flex items-center gap-1.5 rounded-lg border border-emerald-200/80 bg-white px-3 py-2 text-[11px] font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      <span>{t("codZeroAdvance")}</span>
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-extrabold text-[#0B1528]">
                      <ArrowLeftRight className="h-3.5 w-3.5 text-slate-500" />
                      <span>{t("altBaridiTitle")}</span>
                    </div>
                    <p className="text-[11px] leading-relaxed text-slate-500">
                      {t("altBaridiDesc")}
                    </p>
                  </div>
                </>
              )}

              {order.formula === 1 &&
                order.cashPaymentMethod &&
                order.cashPaymentMethod !== "cod" && (
                <>
                  <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0B1528] text-white">
                          <Landmark className="h-4 w-4" />
                        </span>
                        <span className="text-xs font-extrabold text-[#0B1528]">
                          {getLocalizedPaymentMethodLabel(order.cashPaymentMethod, locale)}
                        </span>
                      </div>
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    </div>
                    <p className="text-[11px] leading-relaxed text-slate-600">
                      {t("cashOrderPrefix", {
                        amount: formatDisplayAmount(order.totalDA, order.totalEUR),
                      })}
                      {order.cashPaymentMethod === "baridimob" && (
                        <>
                          {" "}
                          {t("atRip")}{" "}
                          <strong className="font-mono" dir="ltr">{BARIDIMOB_OFFICIAL_ACCOUNT.rip}</strong>
                        </>
                      )}
                      .
                    </p>
                    <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-semibold text-amber-800">
                      {t("pendingAccounting")}
                    </p>
                    <BaridiMobPayerSummary payer={order.baridimobPayer} />
                    {order.edahabiaPayer && (
                      <div className="rounded-lg border border-slate-200/80 bg-white p-2.5 text-[11px] text-slate-600 space-y-1">
                        <p>
                          {t("edahabiaCardLabel")}{" "}
                          <strong className="font-mono text-[#0B1528]" dir="ltr">
                            •••• {order.edahabiaPayer.cardLast4}
                          </strong>
                        </p>
                        <p>
                          {t("holderLabel")}{" "}
                          <strong className="text-[#0B1528]">
                            {order.edahabiaPayer.holderName}
                          </strong>{" "}
                          (<span dir="ltr">{order.edahabiaPayer.phone}</span>)
                        </p>
                      </div>
                    )}
                    {order.internationalPayer && (
                      <div className="rounded-lg border border-sky-200 bg-white p-2.5 text-[11px] text-slate-600 space-y-1">
                        <p>
                          {t("holderLabel")}{" "}
                          <strong className="text-[#0B1528]">
                            {order.internationalPayer.holderName}
                          </strong>
                        </p>
                        <p>{t("emailLabel")} <span dir="ltr">{order.internationalPayer.email}</span></p>
                        {order.internationalPayer.cardLast4 && (
                          <p>
                            {t("visaCardLabel")}{" "}
                            <strong className="font-mono" dir="ltr">
                              •••• {order.internationalPayer.cardLast4}
                            </strong>
                          </p>
                        )}
                      </div>
                    )}
                    {order.receiptFileName && (
                      <p className="text-[11px] font-semibold text-emerald-700">
                        {t("receiptAttached", { file: order.receiptFileName })}
                      </p>
                    )}
                  </div>

                  {!order.receiptFileName && (
                    <a
                      href={whatsAppOrderUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>{t("sendReceiptWa")}</span>
                    </a>
                  )}
                </>
              )}

              {/* FORMULE 2 : AVANCE */}
              {order.formula === 2 && (
                <>
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600 text-white">
                          <Landmark className="h-4 w-4" />
                        </span>
                        <span className="text-xs font-extrabold text-[#0B1528]">
                          {t("advanceHeader", {
                            method: getLocalizedPaymentMethodLabel(order.advancePaymentMethod ?? "baridimob", locale),
                            pct: advancePercent,
                          })}
                        </span>
                      </div>
                      <span className="text-xs font-black text-emerald-700">
                        {formatDisplayAmount(order.advanceDA ?? 0, order.advanceEUR)}
                      </span>
                    </div>

                    <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-semibold text-amber-800">
                      {t("pendingAdvanceVal")}
                    </p>
                    <BaridiMobPayerSummary payer={order.baridimobPayer} />
                    {order.edahabiaPayer && (
                      <div className="rounded-lg border border-slate-200/80 bg-white p-2.5 text-[11px] text-slate-600 space-y-1">
                        <p>
                          {t("edahabiaCardLabel")} <strong dir="ltr">•••• {order.edahabiaPayer.cardLast4}</strong>
                        </p>
                        <p>
                          {t("holderLabel")} <strong>{order.edahabiaPayer.holderName}</strong>
                        </p>
                      </div>
                    )}
                    {order.internationalPayer && (
                      <div className="rounded-lg border border-sky-200 bg-white p-2.5 text-[11px] text-slate-600 space-y-1">
                        <p>
                          {t("paymentLabel")} <strong>{getLocalizedPaymentMethodLabel(order.internationalPayer.method, locale)}</strong>
                        </p>
                        <p>
                          {t("holderLabel")} <strong>{order.internationalPayer.holderName}</strong> (<span dir="ltr">{order.internationalPayer.email}</span>)
                        </p>
                      </div>
                    )}

                    {order.receiptFileName ? (
                      <p className="text-[11px] font-semibold text-emerald-700">
                        {t("proofAttached", { file: order.receiptFileName })}
                      </p>
                    ) : (
                      <a
                        href={whatsAppOrderUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-[11px] font-bold text-white hover:bg-emerald-700"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span>{t("sendAdvanceReceiptWa")}</span>
                      </a>
                    )}

                    {order.baridimobRef && (
                      <p className="text-[11px] text-slate-600">
                        {t("baridiRefLabel")} <strong dir="ltr">{order.baridimobRef}</strong>
                      </p>
                    )}
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-[#0B1528]">
                        {t("restAtDelivery")}
                      </span>
                      <span className="text-xs font-black text-[#0B1528]">
                        {formatDA(order.restDA ?? 0)}
                      </span>
                    </div>
                    <p className="text-[11px] leading-relaxed text-slate-500">
                      {t("chosenModalPrefix")}{" "}
                      <strong className="text-[#0B1528]">
                        {getLocalizedPaymentMethodLabel(order.balanceMethod ?? "cod_cash", locale)}
                      </strong>{" "}
                      {t("afterUnpack")}
                    </p>
                  </div>
                </>
              )}

              {/* FORMULE 3 : FACILITÉ 3 MOIS — SUITE SUR WHATSAPP */}
              {order.formula === 3 && (
                <>
                  <div className="rounded-xl border-2 border-emerald-500/80 bg-emerald-50/60 p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600 text-white">
                          <Calendar className="h-4 w-4" />
                        </span>
                        <span className="text-xs font-extrabold text-[#0B1528]">
                          {t("faciliteWaTitle")}
                        </span>
                      </div>
                      <span className="rounded bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                        {t("zeroInterestTag")}
                      </span>
                    </div>

                    <p className="text-[11px] leading-relaxed text-slate-700">
                      {t("faciliteWaSummary", {
                        amount: formatDA(order.totalDA),
                        due: order.dueDateLabel ? t("dueSuffix", { date: order.dueDateLabel }) : "",
                      })}
                    </p>

                    <ol className="space-y-1.5 text-[11px] text-slate-600">
                      <li className="flex items-start gap-1.5">
                        <span className="font-extrabold text-emerald-700">1.</span>
                        <span>{t("facWaStep1")}</span>
                      </li>
                      <li className="flex items-start gap-1.5">
                        <span className="font-extrabold text-emerald-700">2.</span>
                        <span>{t("facWaStep2")}</span>
                      </li>
                      <li className="flex items-start gap-1.5">
                        <span className="font-extrabold text-emerald-700">3.</span>
                        <span>{t("facWaStep3")}</span>
                      </li>
                    </ol>

                    <a
                      href={whatsAppOrderUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-xs font-extrabold text-white shadow-xs hover:bg-emerald-700 transition-colors"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>{t("facWaCta")}</span>
                      <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                    </a>
                  </div>
                </>
              )}

              <p className="flex items-center justify-center gap-1.5 text-center text-[10px] text-slate-400">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                <span>{t("secureTransactions")}</span>
              </p>
            </div>

            {/* Carte 2 : ASSISTANCE DIRECTE */}
            <div className="rounded-2xl bg-[#3B495E] p-5 text-white shadow-xs space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-300">
                  <Headphones className="h-3.5 w-3.5" />
                  <span>{t("directAssistance")}</span>
                </div>
                <h3 className="text-lg font-extrabold text-white">
                  {order.formula === 3
                    ? t("assistTitleF3")
                    : t("assistTitleDefault")}
                </h3>
                <p className="text-xs leading-relaxed text-slate-200">
                  {order.formula === 3
                    ? t("assistDescF3")
                    : t("assistDescDefault")}
                </p>
              </div>

              <div className="space-y-2.5">
                <a
                  href={`tel:+213${BARIDIMOB_OFFICIAL_ACCOUNT.whatsappDisplay.replace(/\s+/g, "").slice(1)}`}
                  className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/10 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/15 transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 text-emerald-300" />
                    <span dir="ltr">{BARIDIMOB_OFFICIAL_ACCOUNT.whatsappDisplay}</span>
                  </span>
                  <span className="text-[10px] font-semibold text-emerald-300">
                    {t("directCall")}
                  </span>
                </a>

                <a
                  href={whatsAppOrderUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-between gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-xs font-extrabold text-white hover:bg-emerald-500 transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <MessageCircle className="h-4 w-4" />
                    <span>
                      {order.formula === 3
                        ? t("continueWa")
                        : t("assistWa")}
                    </span>
                  </span>
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                </a>
              </div>
            </div>
          </aside>
        </div>

        {/* Liens de poursuite sous la confirmation */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          {remainingCartCount > 0 && (
            <Link
              href="/panier"
              className="inline-flex items-center gap-2 rounded-xl bg-[#0B1528] px-5 py-3 text-xs font-bold text-white hover:bg-slate-800"
            >
              <span>{t("finalizeOther", { count: remainingCartCount })}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
          )}
          <Link
            href={`/suivi-commande?ref=${encodeURIComponent(order.reference)}`}
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-600 bg-white px-5 py-3 text-xs font-bold text-emerald-700 hover:bg-emerald-50"
          >
            <Truck className="h-4 w-4" />
            <span>{t("trackOrderShort")}</span>
          </Link>
          <Link
            href="/categories"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-xs font-bold text-white hover:bg-emerald-700"
          >
            <span>{t("continueShopping")}</span>
            <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-xs font-bold text-[#0B1528] hover:bg-slate-50"
          >
            <span>{t("backHomeCta")}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

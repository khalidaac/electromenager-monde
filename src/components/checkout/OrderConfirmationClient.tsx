"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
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
  User,
  Wallet,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatPriceDA } from "@/data/catalog";
import { BARIDIMOB_OFFICIAL_ACCOUNT, formatWilayaShort } from "@/data/wilayas";
import {
  type ConfirmedOrderRecord,
  loadConfirmedOrder,
} from "@/data/orderConfirmation";
import {
  formatEUR,
  formatPriceEURFromDA,
  getPaymentMethodLabel,
} from "@/data/currency";

function buildWhatsAppOrderUrl(order: ConfirmedOrderRecord): string {
  const itemsText = order.items
    .map(
      (item) =>
        `- ${item.product.name}${item.selectedColor ? ` [${item.selectedColor}]` : ""} (x${item.quantity}) : ${formatPriceDA(item.product.priceDA * item.quantity)}`
    )
    .join("\n");

  const eurSuffix =
    order.currency === "EUR"
      ? ` / ${order.totalEUR !== undefined ? formatEUR(order.totalEUR) : formatPriceEURFromDA(order.totalDA)}`
      : "";

  let message: string;
  if (order.formula === 3) {
    message = [
      `Bonjour Électroménager Monde,`,
      `Ma commande en Facilité 3 mois est confirmée et je vous contacte pour poursuivre le paiement sur WhatsApp :`,
      `• Réf. commande : ${order.reference}`,
      `• Client : ${order.fullName} (${order.phone})`,
      `• Ville / Wilaya : ${order.commune}, ${formatWilayaShort(order.wilaya)}`,
      `• Total du dossier : ${formatPriceDA(order.totalDA)}${eurSuffix} (0% intérêt)`,
      order.dueDateLabel ? `• Échéance max (90j) : ${order.dueDateLabel}` : "",
      `Articles réservés :`,
      itemsText,
    ]
      .filter(Boolean)
      .join("\n");
  } else if (order.formula === 2) {
    const advEur =
      order.currency === "EUR"
        ? ` / ${order.advanceEUR !== undefined ? formatEUR(order.advanceEUR) : formatPriceEURFromDA(order.advanceDA ?? 0)}`
        : "";
    message = [
      `Bonjour Électroménager Monde,`,
      `Je viens de confirmer ma commande avec Avance n° ${order.reference}.`,
      `• Client : ${order.fullName} (${order.phone})`,
      `• Avance (${getPaymentMethodLabel(order.advancePaymentMethod ?? "baridimob")}) : ${formatPriceDA(order.advanceDA ?? 0)}${advEur}`,
      `• Reste à la livraison : ${formatPriceDA(order.restDA ?? 0)}`,
      `• Total : ${formatPriceDA(order.totalDA)}${eurSuffix}`,
    ].join("\n");
  } else {
    message = [
      `Bonjour Électroménager Monde,`,
      `Concernant ma commande Cash n° ${order.reference} (${formatPriceDA(order.totalDA)}${eurSuffix}).`,
      `• Mode : ${getPaymentMethodLabel(order.cashPaymentMethod ?? "cod")}`,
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
  if (!payer) return null;
  return (
    <div className="rounded-lg border border-slate-200/80 bg-white p-2.5 text-[11px] text-slate-600 space-y-1">
      <p>
        Compte émetteur : <strong className="font-mono text-[#0B1528]">{payer.senderRip}</strong>
      </p>
      <p>
        Titulaire : <strong className="text-[#0B1528]">{payer.senderAccountName}</strong> (
        {payer.senderPhone})
      </p>
      {payer.transactionRef && (
        <p>
          Réf. opération : <strong className="text-[#0B1528]">{payer.transactionRef}</strong>
        </p>
      )}
    </div>
  );
}

export function OrderConfirmationClient() {
  const { cart } = useStore();
  const [order, setOrder] = useState<ConfirmedOrderRecord | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [copiedRef, setCopiedRef] = useState(false);

  useEffect(() => {
    setOrder(loadConfirmedOrder());
    setHydrated(true);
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
          Chargement de votre confirmation de commande...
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
            Aucune commande récente à afficher
          </h1>
          <p className="text-sm text-slate-500">
            Finalisez d&apos;abord une commande depuis votre panier pour consulter votre bon de
            confirmation officiel.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/panier"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
            >
              <span>Voir mon panier</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/categories"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-bold text-[#0B1528] hover:bg-slate-50"
            >
              <span>Découvrir nos produits</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const totalPieces = order.items.reduce((sum, i) => sum + i.quantity, 0);
  const wilayaShort = formatWilayaShort(order.wilaya);
  const whatsAppOrderUrl = buildWhatsAppOrderUrl(order);

  const isEur = order.currency === "EUR";
  const formatDisplayAmount = (amountDA: number, explicitEUR?: number) =>
    isEur
      ? explicitEUR !== undefined
        ? `${formatEUR(explicitEUR)} (≈ ${formatPriceDA(amountDA)})`
        : `${formatPriceEURFromDA(amountDA)} (≈ ${formatPriceDA(amountDA)})`
      : formatPriceDA(amountDA);

  const formulaConfig = {
    1: {
      badge: "FORMULE 1 • COMMANDE CASH",
      title: `Merci ${order.fullName} ! Votre commande Cash est enregistrée.`,
      subtitle:
        order.cashPaymentMethod === "baridimob" ||
        order.cashPaymentMethod === "edahabia" ||
        order.cashPaymentMethod === "visa" ||
        order.cashPaymentMethod === "paypal"
          ? `Votre règlement par ${getPaymentMethodLabel(order.cashPaymentMethod)} va être vérifié par notre service comptabilité pour déclencher l'expédition rapide.`
          : "Un conseiller vous contactera sous 15 minutes pour confirmer l'horaire de livraison. Vous réglez en espèces à la réception.",
      articlesStatus: "Stock bloqué — Expédition directe",
      subtotalLabel: "Sous-total articles (Comptant)",
      deliveryCardTitle: "Coordonnées et adresse de livraison",
      deliveryPill: "Livraison programmée",
      netTitle: isEur
        ? "MONTANT TOTAL NET À RÉGLER (EUROS €)"
        : "MONTANT TOTAL NET À RÉGLER (CASH)",
      netSub: "Livraison gratuite incluse. Aucun frais supplémentaire.",
      netAmount: order.totalDA,
      netAmountEUR: order.totalEUR,
      paymentCardTitle: "Mode de règlement Cash",
    },
    2: {
      badge: "FORMULE 2 • COMMANDE AVEC AVANCE LIBRE",
      title: `Merci ${order.fullName} ! Votre réservation avec Avance est enregistrée.`,
      subtitle:
        `Votre commande est enregistrée. Votre avance (${getPaymentMethodLabel(order.advancePaymentMethod ?? "baridimob")}) va être vérifiée, et vous avez jusqu'à 3 mois${order.dueDateLabel ? ` (${order.dueDateLabel})` : ""} pour finir de payer le reste.`,
      articlesStatus: "En attente validation de l'avance",
      subtotalLabel: "Sous-total articles (Avec Avance)",
      deliveryCardTitle: "Coordonnées et adresse de livraison",
      deliveryPill: "Solde sous 3 mois max",
      netTitle: isEur ? "AVANCE INITIALE VERSÉE (EUROS €)" : "AVANCE INITIALE VERSÉE",
      netSub: `Prix total : ${formatDisplayAmount(order.totalDA, order.totalEUR)} • Reste à solder sous 3 mois : ${formatDisplayAmount(order.restDA ?? 0, order.restEUR)}`,
      netAmount: order.advanceDA ?? order.totalDA,
      netAmountEUR: order.advanceEUR,
      paymentCardTitle: "Suivi Avance & Solde sous 3 mois",
    },
    3: {
      badge: "FORMULE 3 • FACILITÉ 3 MOIS",
      title: `Merci ${order.fullName} ! Votre commande en Facilité est confirmée.`,
      subtitle:
        "Votre réservation est bien confirmée. Pour poursuivre le paiement et planifier vos versements libres sur 3 mois, continuez directement sur WhatsApp avec notre équipe.",
      articlesStatus: "Réservé & Scellé en entrepôt",
      subtotalLabel: "Prix catalogue réservé (Facilité 3 Mois)",
      deliveryCardTitle: "Coordonnées client & Réservation",
      deliveryPill: "Livraison après solde complet",
      netTitle: "RESTE À SOLDER SOUS 3 MOIS (90 JOURS MAX)",
      netSub: `0 ${isEur ? "€" : "DA"} payé aujourd'hui • 0% d'intérêt${
        order.dueDateLabel ? ` • Échéance : ${order.dueDateLabel}` : ""
      }`,
      netAmount: order.totalDA,
      netAmountEUR: order.totalEUR,
      paymentCardTitle: "Suite du paiement sur WhatsApp",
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
              COMMANDE N°
            </span>
            <span className="font-mono text-xs font-extrabold text-[#0B1528] sm:text-sm">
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
                  <span>Copié</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  <span>Copier</span>
                </>
              )}
            </button>
          </div>
        </div>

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
                    ARTICLES COMMANDÉS ({totalPieces} PIÈCE{totalPieces > 1 ? "S" : ""})
                  </h2>
                </div>
                <span className="text-xs font-bold text-emerald-700">
                  {formulaConfig.articlesStatus}
                </span>
              </div>

              <div className="space-y-3.5 p-5">
                {order.items.map((item) => (
                  <article
                    key={`${item.product.id}-${item.formula}-${item.selectedColor ?? ""}`}
                    className="flex flex-col gap-4 rounded-xl border border-slate-100 bg-[#FAFBFD] p-4 sm:flex-row sm:items-center"
                  >
                    <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-slate-100 bg-white">
                      <img
                        src={item.product.image}
                        alt={item.product.name}
                        className="h-full w-full object-cover"
                      />
                    </div>

                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          {item.product.brand}
                        </span>
                        <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                          Garantie {item.product.warrantyMonths ?? 12} Mois
                        </span>
                      </div>

                      <Link
                        href={`/produits/${item.product.slug}`}
                        className="block text-sm font-extrabold text-[#0B1528] hover:text-emerald-700 sm:text-base"
                      >
                        {item.product.name}
                      </Link>

                      <p className="font-mono text-[11px] text-slate-400">
                        Réf. constructeur : {item.product.id.toUpperCase()}
                        {item.selectedColor ? ` • Couleur : ${item.selectedColor}` : ""}
                      </p>

                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        {item.product.highlights.slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="rounded border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-medium text-slate-600"
                          >
                            {tag}
                          </span>
                        ))}
                        <span className="rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                          Emballage d&apos;usine scellé
                        </span>
                      </div>
                    </div>

                    <div className="shrink-0 sm:text-right">
                      <span className="block text-lg font-black text-[#0B1528]">
                        {formatPriceDA(item.product.priceDA * item.quantity)}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        Quantité : {item.quantity} unité{item.quantity > 1 ? "s" : ""}
                      </span>
                    </div>
                  </article>
                ))}
              </div>

              {/* Détail financier spécifique à la formule */}
              <div className="border-t border-slate-100 px-5 pb-5 pt-4 space-y-4">
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">{formulaConfig.subtotalLabel}</span>
                    <span className="font-extrabold text-[#0B1528]">
                      {formatPriceDA(order.totalDA)}
                    </span>
                  </div>

                  {order.formula === 2 && (
                    <>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-500">
                          Avance BaridiMob ({advancePercent}%) :
                        </span>
                        <span className="font-extrabold text-emerald-700">
                          {formatPriceDA(order.advanceDA ?? 0)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-500">
                          Reste à solder sous 3 mois{order.dueDateLabel ? ` (jusqu'au ${order.dueDateLabel})` : ""} :
                        </span>
                        <span className="font-extrabold text-[#0B1528]">
                          {formatPriceDA(order.restDA ?? 0)}
                        </span>
                      </div>
                    </>
                  )}

                  {order.formula === 3 && (
                    <>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-500">Montant exigé aujourd&apos;hui :</span>
                        <span className="font-extrabold text-emerald-700">0 DA</span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-500">
                          Frais de dossier / Majoration (3 mois) :
                        </span>
                        <span className="font-extrabold text-emerald-700">0 DA (0% intérêt)</span>
                      </div>
                    </>
                  )}

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">
                      Frais d&apos;expédition &amp; manutention sécurisée (58 Wilayas) :
                    </span>
                    <span className="font-extrabold text-emerald-700">0 DA (OFFERT)</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">
                      Frais de déballage et test avant remise :
                    </span>
                    <span className="font-extrabold text-emerald-700">INCLUS (GRATUIT)</span>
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
                  <div className="sm:text-right shrink-0">
                    <span className="block text-2xl font-black tracking-tight text-emerald-700 sm:text-3xl">
                      {isEur
                        ? formulaConfig.netAmountEUR !== undefined
                          ? formatEUR(formulaConfig.netAmountEUR)
                          : formatPriceEURFromDA(formulaConfig.netAmount)
                        : formatPriceDA(formulaConfig.netAmount)}
                    </span>
                    {isEur && (
                      <span className="block text-xs font-bold text-slate-600">
                        ≈ {formatPriceDA(formulaConfig.netAmount)}
                      </span>
                    )}
                    <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-400">
                      TTC • FACTURE AVEC GARANTIE TAMPONNÉE INCLUSE
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* Carte 2 : Coordonnées & Livraison (adaptée si Facilité 3 mois) */}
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
                    DESTINATAIRE
                  </span>
                  <p className="flex items-center gap-1.5 text-sm font-extrabold text-[#0B1528]">
                    <User className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span>{order.fullName}</span>
                  </p>
                  <p className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#0B1528]">
                    <Phone className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    <span>{order.phone}</span>
                    <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                      Joignable
                    </span>
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200/70 bg-slate-50/80 p-4 space-y-1.5">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    DESTINATION 58 WILAYAS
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
                      Note : {order.instructions}
                    </p>
                  )}
                </div>
              </div>

              {order.formula === 3 ? (
                <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200/80 bg-emerald-50/70 p-4 text-xs leading-relaxed text-slate-700">
                  <Lock className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <div>
                    <p className="font-extrabold text-[#0B1528]">
                      Conservation scellée en entrepôt &amp; suivi WhatsApp
                    </p>
                    <p className="mt-0.5 text-slate-600">
                      Vos appareils sont mis de côté sous emballage d&apos;origine scellé. Chaque
                      versement (BaridiMob ou en magasin) est suivi et validé par message WhatsApp
                      avec reçu officiel jusqu&apos;au solde complet qui déclenche la livraison ou
                      le retrait.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200/80 bg-emerald-50/70 p-4 text-xs leading-relaxed text-slate-700">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <div>
                    <p className="font-extrabold text-[#0B1528]">
                      Protocole de déballage obligatoire avant signature
                    </p>
                    <p className="mt-0.5 text-slate-600">
                      Nos livreurs ont pour consigne de déballer complètement vos appareils, de les
                      mettre à nu avec le bon de garantie du représentant chargé de vérifier la
                      conformité des scellés avant que vous ne remettiez le moindre dinar.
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

              {/* FORMULE 1 : CASH */}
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
                          Espèces à la livraison
                        </span>
                      </div>
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    </div>
                    <p className="text-[11px] leading-relaxed text-slate-600">
                      Vous réglez votre commande d&apos;un montant de{" "}
                      <strong className="text-[#0B1528]">{formatPriceDA(order.totalDA)}</strong>{" "}
                      directement en espèces au livreur après déballage et vérification complète
                      des appareils à domicile.
                    </p>
                    <p className="flex items-center gap-1.5 rounded-lg border border-emerald-200/80 bg-white px-3 py-2 text-[11px] font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      <span>Zéro avance payée. 100% du paiement à réception.</span>
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-extrabold text-[#0B1528]">
                      <ArrowLeftRight className="h-3.5 w-3.5 text-slate-500" />
                      <span>Option alternative : BaridiMob</span>
                    </div>
                    <p className="text-[11px] leading-relaxed text-slate-500">
                      Si vous préférez régler par virement électronique lors de la réception à
                      domicile, le livreur vous communiquera le RIP officiel BaridiMob pour
                      effectuer l&apos;opération devant lui.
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
                          {getPaymentMethodLabel(order.cashPaymentMethod)}
                        </span>
                      </div>
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    </div>
                    <p className="text-[11px] leading-relaxed text-slate-600">
                      Commande Cash de{" "}
                      <strong className="text-[#0B1528]">
                        {formatDisplayAmount(order.totalDA, order.totalEUR)}
                      </strong>
                      {order.cashPaymentMethod === "baridimob" && (
                        <>
                          {" "}
                          au RIP{" "}
                          <strong className="font-mono">{BARIDIMOB_OFFICIAL_ACCOUNT.rip}</strong>
                        </>
                      )}
                      .
                    </p>
                    <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-semibold text-amber-800">
                      Statut : En attente de validation comptable
                    </p>
                    <BaridiMobPayerSummary payer={order.baridimobPayer} />
                    {order.edahabiaPayer && (
                      <div className="rounded-lg border border-slate-200/80 bg-white p-2.5 text-[11px] text-slate-600 space-y-1">
                        <p>
                          Carte Edahabia :{" "}
                          <strong className="font-mono text-[#0B1528]">
                            •••• {order.edahabiaPayer.cardLast4}
                          </strong>
                        </p>
                        <p>
                          Titulaire :{" "}
                          <strong className="text-[#0B1528]">
                            {order.edahabiaPayer.holderName}
                          </strong>{" "}
                          ({order.edahabiaPayer.phone})
                        </p>
                      </div>
                    )}
                    {order.internationalPayer && (
                      <div className="rounded-lg border border-sky-200 bg-white p-2.5 text-[11px] text-slate-600 space-y-1">
                        <p>
                          Titulaire :{" "}
                          <strong className="text-[#0B1528]">
                            {order.internationalPayer.holderName}
                          </strong>
                        </p>
                        <p>Email : {order.internationalPayer.email}</p>
                        {order.internationalPayer.cardLast4 && (
                          <p>
                            Carte Visa :{" "}
                            <strong className="font-mono">
                              •••• {order.internationalPayer.cardLast4}
                            </strong>
                          </p>
                        )}
                      </div>
                    )}
                    {order.receiptFileName && (
                      <p className="text-[11px] font-semibold text-emerald-700">
                        Reçu joint : {order.receiptFileName}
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
                      <span>Envoyer le reçu sur WhatsApp</span>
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
                          Avance {getPaymentMethodLabel(order.advancePaymentMethod ?? "baridimob")} ({advancePercent}%)
                        </span>
                      </div>
                      <span className="text-xs font-black text-emerald-700">
                        {formatDisplayAmount(order.advanceDA ?? 0, order.advanceEUR)}
                      </span>
                    </div>

                    <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-semibold text-amber-800">
                      Statut : En attente de validation de l&apos;avance
                    </p>
                    <BaridiMobPayerSummary payer={order.baridimobPayer} />
                    {order.edahabiaPayer && (
                      <div className="rounded-lg border border-slate-200/80 bg-white p-2.5 text-[11px] text-slate-600 space-y-1">
                        <p>
                          Carte Edahabia : <strong>•••• {order.edahabiaPayer.cardLast4}</strong>
                        </p>
                        <p>
                          Titulaire : <strong>{order.edahabiaPayer.holderName}</strong>
                        </p>
                      </div>
                    )}
                    {order.internationalPayer && (
                      <div className="rounded-lg border border-sky-200 bg-white p-2.5 text-[11px] text-slate-600 space-y-1">
                        <p>
                          Paiement : <strong>{getPaymentMethodLabel(order.internationalPayer.method)}</strong>
                        </p>
                        <p>
                          Titulaire : <strong>{order.internationalPayer.holderName}</strong> ({order.internationalPayer.email})
                        </p>
                      </div>
                    )}

                    {order.receiptFileName ? (
                      <p className="text-[11px] font-semibold text-emerald-700">
                        Justificatif joint : {order.receiptFileName}
                      </p>
                    ) : (
                      <a
                        href={whatsAppOrderUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-[11px] font-bold text-white hover:bg-emerald-700"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span>Envoyer le reçu d&apos;avance sur WhatsApp</span>
                      </a>
                    )}

                    {order.baridimobRef && (
                      <p className="text-[11px] text-slate-600">
                        Réf. BaridiMob : <strong>{order.baridimobRef}</strong>
                      </p>
                    )}
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-[#0B1528]">
                        Reste à payer à la livraison
                      </span>
                      <span className="text-xs font-black text-[#0B1528]">
                        {formatPriceDA(order.restDA ?? 0)}
                      </span>
                    </div>
                    <p className="text-[11px] leading-relaxed text-slate-500">
                      Modalité choisie :{" "}
                      <strong className="text-[#0B1528]">
                        {order.balanceMethod === "cod_baridimob"
                          ? "Virement BaridiMob devant le livreur"
                          : order.balanceMethod === "cod_edahabia"
                            ? "Carte Edahabia devant le livreur"
                            : order.balanceMethod === "cod_visa"
                              ? "Carte Visa (Étranger • EUR)"
                              : order.balanceMethod === "cod_paypal"
                                ? "PayPal International (Étranger • EUR)"
                                : "Espèces main à main au livreur"}
                      </strong>{" "}
                      après déballage et test complet.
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
                          Facilité 3 Mois • WhatsApp
                        </span>
                      </div>
                      <span className="rounded bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                        0% intérêt
                      </span>
                    </div>

                    <p className="text-[11px] leading-relaxed text-slate-700">
                      Votre demande est confirmée ({formatPriceDA(order.totalDA)} sur 90 jours
                      {order.dueDateLabel ? ` jusqu'au ${order.dueDateLabel}` : ""}).{" "}
                      <strong>Toute la suite du paiement se déroule sur WhatsApp</strong> :
                      premier versement libre, reçus et planification de livraison.
                    </p>

                    <ol className="space-y-1.5 text-[11px] text-slate-600">
                      <li className="flex items-start gap-1.5">
                        <span className="font-extrabold text-emerald-700">1.</span>
                        <span>Ouvrez la conversation WhatsApp avec votre n° pré-rempli.</span>
                      </li>
                      <li className="flex items-start gap-1.5">
                        <span className="font-extrabold text-emerald-700">2.</span>
                        <span>Effectuez vos versements libres selon votre rythme (BaridiMob ou en magasin).</span>
                      </li>
                      <li className="flex items-start gap-1.5">
                        <span className="font-extrabold text-emerald-700">3.</span>
                        <span>Dès le solde complété, retrait en magasin ou livraison à domicile.</span>
                      </li>
                    </ol>

                    <a
                      href={whatsAppOrderUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-xs font-extrabold text-white shadow-xs hover:bg-emerald-700 transition-colors"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>Poursuivre le paiement sur WhatsApp</span>
                      <ArrowRight className="h-4 w-4" />
                    </a>
                  </div>
                </>
              )}

              <p className="flex items-center justify-center gap-1.5 text-center text-[10px] text-slate-400">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                <span>Transactions 100% sécurisées sans intermédiaire bancaire</span>
              </p>
            </div>

            {/* Carte 2 : ASSISTANCE DIRECTE */}
            <div className="rounded-2xl bg-[#3B495E] p-5 text-white shadow-xs space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-300">
                  <Headphones className="h-3.5 w-3.5" />
                  <span>ASSISTANCE DIRECTE</span>
                </div>
                <h3 className="text-lg font-extrabold text-white">
                  {order.formula === 3
                    ? "Finaliser la suite sur WhatsApp"
                    : "Besoin d'ajuster l'horaire ?"}
                </h3>
                <p className="text-xs leading-relaxed text-slate-200">
                  {order.formula === 3
                    ? "Notre conseiller Facilité 3 Mois vous répond immédiatement sur WhatsApp pour ouvrir votre suivi de versements."
                    : "Une question sur la livraison ou un changement d'adresse ? Les équipes d'Électroménager Monde sont joignables sans attente."}
                </p>
              </div>

              <div className="space-y-2.5">
                <a
                  href={`tel:+213${BARIDIMOB_OFFICIAL_ACCOUNT.whatsappDisplay.replace(/\s+/g, "").slice(1)}`}
                  className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/10 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/15 transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 text-emerald-300" />
                    <span>{BARIDIMOB_OFFICIAL_ACCOUNT.whatsappDisplay}</span>
                  </span>
                  <span className="text-[10px] font-semibold text-emerald-300">
                    Appel Direct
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
                        ? "Continuer mon paiement sur WhatsApp"
                        : "Assistance WhatsApp"}
                    </span>
                  </span>
                  <ArrowRight className="h-4 w-4" />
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
              <span>Finaliser mes autres articles ({remainingCartCount})</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
          <Link
            href="/categories"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-xs font-bold text-white hover:bg-emerald-700"
          >
            <span>Continuer mes achats</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-xs font-bold text-[#0B1528] hover:bg-slate-50"
          >
            <span>Retour à l&apos;accueil</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

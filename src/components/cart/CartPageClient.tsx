"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Info,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatPriceDA } from "@/data/catalog";
import { computeAdvanceDeposit } from "@/data/wilayas";
import type { CartItem, PurchaseFormula } from "@/types/ecommerce";

export function CartPageClient() {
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
      <span className="text-[11px] font-medium text-slate-500">Formule :</span>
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
        aria-label={`Choisir la formule pour ${item.product.name}`}
        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0B1528] focus:border-emerald-500 focus:outline-none"
      >
        <option value={1}>
          Achat Cash ({formatPriceDA(item.product.priceDA * item.quantity)})
        </option>
        <option value={2}>
          Achat avec Avance libre (3 mois max)
        </option>
        <option value={3}>
          Facilité 3 mois (Strict {formatPriceDA(item.product.priceDA * item.quantity)})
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
              MON PANIER
            </h1>
            {cartCount > 0 && (
              <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                {cartCount} article{cartCount > 1 ? "s" : ""} réparti
                {cartCount > 1 ? "s" : ""} en {activeFormulasCount} formule
                {activeFormulasCount > 1 ? "s" : ""}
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
              Vider tout le panier
            </button>
          )}
        </div>

        {cart.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center shadow-2xs">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <ShoppingBag className="h-8 w-8" />
            </div>
            <h2 className="mt-4 text-xl font-extrabold text-[#0B1528]">
              Votre panier est vide pour le moment
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-500">
              Découvrez nos équipements de grandes marques garantis jusqu&apos;à 24 mois selon la
              marque, sélectionnez vos produits préférés et profitez d&apos;une livraison rapide
              dans les 58 wilayas.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/promotions"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-700"
              >
                <span>Découvrir les promotions</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/categories"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-[#0B1528] hover:bg-slate-50"
              >
                <span>Explorer les catégories</span>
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
                        FORMULE 1
                      </span>
                      <div>
                        <h2 className="text-base font-extrabold">Mes achats cash</h2>
                        <p className="text-[11px] text-slate-300">
                          Paiement direct à 100 % par BaridiMob ou en espèces à la livraison
                          (aucun acompte).
                        </p>
                      </div>
                    </div>
                    <span className="self-start rounded-md border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-slate-200 sm:self-auto shrink-0">
                      {cashItems.reduce((s, i) => s + i.quantity, 0)} article
                      {cashItems.reduce((s, i) => s + i.quantity, 0) > 1 ? "s" : ""}{" "}
                      sélectionné
                    </span>
                  </div>

                  <div className="divide-y divide-slate-100 p-5">
                    {cashItems.map((item) => (
                      <div
                        key={`${item.product.id}-f1-${item.selectedColor ?? ""}`}
                        className="flex flex-col gap-4 py-4 first:pt-0 last:pb-0 sm:flex-row"
                      >
                        <div className="w-full sm:w-32 shrink-0 space-y-1.5">
                          <div className="aspect-[4/3] overflow-hidden rounded-xl bg-[#F4F7FA]">
                            <img
                              src={item.product.image}
                              alt={item.product.name}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <span className="block text-center text-[10px] font-semibold text-slate-500">
                            {item.product.highlights[0] || item.product.categoryName}
                          </span>
                        </div>

                        <div className="flex-1 min-w-0 space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                              {item.product.brand}
                            </span>
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                              En stock Alger
                            </span>
                          </div>

                          <Link
                            href={`/produits/${item.product.slug}`}
                            className="block text-sm font-extrabold text-[#0B1528] hover:text-emerald-700 sm:text-base"
                          >
                            {item.product.name}
                          </Link>

                          {item.selectedColor && (
                            <span className="inline-block rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                              Couleur : {item.selectedColor}
                            </span>
                          )}

                          <div className="grid grid-cols-1 gap-2 rounded-xl border border-slate-100 bg-slate-50 p-3 sm:grid-cols-2">
                            <div>
                              <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-400">
                                PRIX CATALOGUE OFFICIEL
                              </span>
                              <span className="text-sm font-extrabold text-[#0B1528]">
                                {formatPriceDA(item.product.priceDA * item.quantity)}
                              </span>
                            </div>
                            <div>
                              <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-400">
                                MONTANT À RÉGLER
                              </span>
                              <span className="text-sm font-extrabold text-emerald-700">
                                {formatPriceDA(item.product.priceDA * item.quantity)}{" "}
                                <span className="text-[10px] font-medium text-slate-500">
                                  (100% à réception)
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
                              Supprimer
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-col gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        SOUS-TOTAL ACHATS CASH
                      </span>
                      <div className="flex items-baseline gap-2">
                        <span className="text-lg font-black text-[#0B1528]">
                          {formatPriceDA(cashTotal)}
                        </span>
                        <span className="text-[11px] font-semibold text-emerald-700">
                          (Aucun acompte requis)
                        </span>
                      </div>
                    </div>

                    <Link
                      href="/commander/cash"
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-emerald-700"
                    >
                      <span>Continuer ma commande Cash</span>
                      <ArrowRight className="h-4 w-4" />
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
                        FORMULE 2
                      </span>
                      <div>
                        <h2 className="text-base font-extrabold">Mes achats avec avance libre</h2>
                        <p className="text-[11px] text-slate-300">
                          Vous donnez le montant d&apos;avance de votre choix au début (aucun montant
                          exigé) et vous finissez de payer le reste sous 3 mois maximum.
                        </p>
                      </div>
                    </div>
                    <span className="self-start rounded-md border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-slate-200 sm:self-auto shrink-0">
                      {advanceItems.reduce((s, i) => s + i.quantity, 0)} article
                      {advanceItems.reduce((s, i) => s + i.quantity, 0) > 1 ? "s" : ""}{" "}
                      sélectionné
                    </span>
                  </div>

                  <div className="divide-y divide-slate-100 p-5">
                    {advanceItems.map((item) => {
                      const itemTotal = item.product.priceDA * item.quantity;
                      const deposit = computeAdvanceDeposit(item);
                      const rest = Math.max(0, itemTotal - deposit);

                      return (
                        <div
                          key={`${item.product.id}-f2-${item.selectedColor ?? ""}`}
                          className="flex flex-col gap-4 py-4 first:pt-0 last:pb-0 sm:flex-row"
                        >
                          <div className="w-full sm:w-32 shrink-0 space-y-1.5">
                            <div className="aspect-[4/3] overflow-hidden rounded-xl bg-[#F4F7FA]">
                              <img
                                src={item.product.image}
                                alt={item.product.name}
                                className="h-full w-full object-cover"
                              />
                            </div>
                            <span className="block text-center text-[10px] font-semibold text-slate-500">
                              {item.product.highlights[0] || item.product.categoryName}
                            </span>
                          </div>

                          <div className="flex-1 min-w-0 space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                {item.product.brand}
                              </span>
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                Réservation immédiate garantie
                              </span>
                            </div>

                            <Link
                              href={`/produits/${item.product.slug}`}
                              className="block text-sm font-extrabold text-[#0B1528] hover:text-emerald-700 sm:text-base"
                            >
                              {item.product.name}
                            </Link>

                            {item.selectedColor && (
                              <span className="inline-block rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                                Couleur : {item.selectedColor}
                              </span>
                            )}

                            <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                              <ShieldCheck className="h-3.5 w-3.5" />
                              Formule sélectionnée : Achat avec Avance (Prix garanti 0 DA frais)
                            </span>

                            <div className="grid grid-cols-1 gap-2 rounded-xl border border-slate-100 bg-slate-50 p-3 sm:grid-cols-3">
                              <div>
                                <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-400">
                                  PRIX NORMAL TOTAL
                                </span>
                                <span className="text-sm font-extrabold text-[#0B1528]">
                                  {formatPriceDA(itemTotal)}
                                </span>
                              </div>
                              <div>
                                <span className="block text-[9px] font-bold uppercase tracking-wider text-emerald-700">
                                  ▸ AVANCE INITIALE (LIBRE)
                                </span>
                                <span className="text-sm font-extrabold text-emerald-700">
                                  Montant au choix
                                </span>
                                <span className="block text-[10px] text-slate-500">
                                  BaridiMob, Edahabia, Visa / PayPal
                                </span>
                              </div>
                              <div>
                                <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-400">
                                  DÉLAI POUR SOLDER
                                </span>
                                <span className="text-sm font-extrabold text-[#0B1528]">
                                  3 mois (90 jours max)
                                </span>
                                <span className="block text-[10px] text-slate-500">
                                  0% intérêt • Sans frais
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
                                Supprimer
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
                        TOTAL FORMULE AVEC AVANCE : {formatPriceDA(advanceTotal)}
                      </span>
                      <div className="flex flex-wrap items-baseline gap-2">
                        <span className="text-lg font-black text-emerald-700">
                          Avance initiale libre (au choix)
                        </span>
                        <span className="text-[11px] text-slate-500">
                          (Solde complet sous 3 mois maximum • 0 % frais)
                        </span>
                      </div>
                    </div>

                    <Link
                      href="/commander/avance"
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-emerald-700"
                    >
                      <span>Continuer avec mon avance</span>
                      <ArrowRight className="h-4 w-4" />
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
                        FORMULE 3
                      </span>
                      <div>
                        <h2 className="text-base font-extrabold">
                          Mes achats en facilité (3 mois sans intérêt)
                        </h2>
                        <p className="text-[11px] text-slate-300">
                          Versements libres en boutique ou par BaridiMob sur 3 mois max.
                          L&apos;appareil vous demeure réservé en entrepôt jusqu&apos;au
                          solde complet.
                        </p>
                      </div>
                    </div>
                    <span className="self-start rounded-md border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-slate-200 sm:self-auto shrink-0">
                      {installmentItems.reduce((s, i) => s + i.quantity, 0)} article
                      {installmentItems.reduce((s, i) => s + i.quantity, 0) > 1 ? "s" : ""}{" "}
                      sélectionné
                    </span>
                  </div>

                  <div className="divide-y divide-slate-100 p-5">
                    {installmentItems.map((item) => {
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
                                alt={item.product.name}
                                className="h-full w-full object-cover"
                              />
                            </div>
                            <span className="block text-center text-[10px] font-semibold text-slate-500">
                              {item.product.highlights[0] || item.product.categoryName}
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
                              {item.product.name}
                            </Link>

                            {item.selectedColor && (
                              <span className="inline-block rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                                Couleur : {item.selectedColor}
                              </span>
                            )}

                            <span className="inline-flex items-center gap-1.5 rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[11px] font-bold text-indigo-700">
                              Formule sélectionnée : Facilité 3 mois (Strict 0 DA de frais / 0%
                              intérêt)
                            </span>

                            <div className="rounded-xl border border-indigo-100 bg-indigo-50/40 p-3 space-y-2.5">
                              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                <div>
                                  <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-400">
                                    PRIX NORMAL CATALOGUE
                                  </span>
                                  <span className="text-sm font-extrabold text-[#0B1528]">
                                    {formatPriceDA(itemTotal)}
                                  </span>
                                </div>
                                <div className="sm:text-right">
                                  <span className="block text-[9px] font-bold uppercase tracking-wider text-indigo-700">
                                    DURÉE DE BLOCAGE
                                  </span>
                                  <span className="text-sm font-extrabold text-[#0B1528]">
                                    90 Jours max (3 Mois)
                                  </span>
                                </div>
                              </div>

                              <div className="border-t border-indigo-100 pt-2 text-[10px] text-slate-600">
                                <span className="flex items-start gap-1.5">
                                  <Calendar className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600" />
                                  Mise à disposition : immédiate au magasin dès versement final.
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
                                Supprimer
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
                        TOTAL ACHAT EN FACILITÉ 3 MOIS
                      </span>
                      <div className="flex items-baseline gap-2">
                        <span className="text-lg font-black text-[#0B1528]">
                          {formatPriceDA(installmentTotal)}
                        </span>
                        <span className="text-[11px] font-semibold text-emerald-700">
                          (0 DA intérêt • Prix normal)
                        </span>
                      </div>
                    </div>

                    <Link
                      href="/commander/facilite"
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B1528] px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-slate-800"
                    >
                      <span>Continuer ma demande de facilité</span>
                      <ArrowRight className="h-4 w-4" />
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
                      Récapitulatif global
                    </h2>
                  </div>
                  <span className="rounded-md bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700">
                    {cartCount} article{cartCount > 1 ? "s" : ""}
                  </span>
                </div>

                {/* Encadré d'explication */}
                <div className="flex items-start gap-2.5 rounded-xl bg-slate-50 border border-slate-100 p-3 text-[11px] leading-relaxed text-slate-600">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                  <p>
                    Ce panier consolide l&apos;ensemble de vos sélections suivant des
                    modalités propres à chaque formule (Comptant, Avance partielle ou
                    étalement sur 3 mois). Les règlements s&apos;effectuent par formule
                    indépendante.
                  </p>
                </div>

                {/* Sous-totaux par formule */}
                <div className="space-y-3 text-xs border-b border-slate-100 pb-4">
                  {cashItems.length > 0 && (
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-bold text-[#0B1528]">
                          • Sous-total Cash ({cashItems.reduce((s, i) => s + i.quantity, 0)}{" "}
                          article{cashItems.reduce((s, i) => s + i.quantity, 0) > 1 ? "s" : ""})
                        </span>
                        <span className="block text-[10px] text-slate-500">
                          Règlement direct BaridiMob ou à la livraison
                        </span>
                      </div>
                      <span className="font-extrabold text-[#0B1528] shrink-0">
                        {formatPriceDA(cashTotal)}
                      </span>
                    </div>
                  )}

                  {advanceItems.length > 0 && (
                    <div className="space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-bold text-[#0B1528]">
                          • Sous-total Avec Avance (
                          {advanceItems.reduce((s, i) => s + i.quantity, 0)} article
                          {advanceItems.reduce((s, i) => s + i.quantity, 0) > 1 ? "s" : ""})
                        </span>
                        <span className="font-extrabold text-[#0B1528] shrink-0">
                          {formatPriceDA(advanceTotal)}
                        </span>
                      </div>
                      <div className="flex justify-between pl-2 text-[11px] text-emerald-700 font-semibold">
                        <span>- Acompte initial à verser :</span>
                        <span>{formatPriceDA(advanceDepositTotal)}</span>
                      </div>
                      <div className="flex justify-between pl-2 text-[11px] text-slate-500">
                        <span>- Solde restant à la livraison :</span>
                        <span>{formatPriceDA(advanceRestTotal)}</span>
                      </div>
                    </div>
                  )}

                  {installmentItems.length > 0 && (
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-bold text-[#0B1528]">
                          • Sous-total Facilité 3 mois (
                          {installmentItems.reduce((s, i) => s + i.quantity, 0)} article
                          {installmentItems.reduce((s, i) => s + i.quantity, 0) > 1
                            ? "s"
                            : ""}
                          )
                        </span>
                        <span className="block text-[10px] text-slate-500">
                          Versements libres sur 90j • 0 % intérêt
                        </span>
                      </div>
                      <span className="font-extrabold text-[#0B1528] shrink-0">
                        {formatPriceDA(installmentTotal)}
                      </span>
                    </div>
                  )}
                </div>

                {/* Valeur globale */}
                <div>
                  <div className="flex items-baseline justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      VALEUR GLOBALE
                    </span>
                    <span className="text-2xl font-black tracking-tight text-[#0B1528]">
                      {formatPriceDA(cartTotalDA)}
                    </span>
                  </div>
                  <p className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Prix normal public exactement garanti sans surcoût
                  </p>
                </div>

                {/* Accès rapide aux étapes */}
                <div>
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                    ACCÈS RAPIDE AUX ÉTAPES :
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      disabled={cashItems.length === 0}
                      onClick={() => scrollToFormula("formule-1")}
                      className="rounded-lg border border-emerald-200 bg-emerald-50 py-1.5 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100 disabled:opacity-40 cursor-pointer"
                    >
                      1. Cash
                    </button>
                    <button
                      type="button"
                      disabled={advanceItems.length === 0}
                      onClick={() => scrollToFormula("formule-2")}
                      className="rounded-lg border border-emerald-200 bg-emerald-50 py-1.5 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100 disabled:opacity-40 cursor-pointer"
                    >
                      2. Avance
                    </button>
                    <button
                      type="button"
                      disabled={installmentItems.length === 0}
                      onClick={() => scrollToFormula("formule-3")}
                      className="rounded-lg border border-indigo-200 bg-indigo-50 py-1.5 text-[11px] font-bold text-indigo-700 hover:bg-indigo-100 disabled:opacity-40 cursor-pointer"
                    >
                      3. Facilité
                    </button>
                  </div>
                </div>

                {/* Points de réassurance */}
                <ul className="space-y-2 border-t border-slate-100 pt-4 text-[11px] text-slate-600">
                  <li className="flex items-start gap-2">
                    <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span>Garantie jusqu&apos;à 24 mois (selon la marque disponible en Algérie)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Truck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span>Déballage et vérification physique avant tout paiement</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span>Conseillers disponibles 6j/7 au 0793 72 26 48</span>
                  </li>
                </ul>

                <a
                  href="https://wa.me/213793722648"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 py-2.5 text-xs font-bold text-[#0B1528] transition-colors hover:border-emerald-500 hover:bg-emerald-50/50"
                >
                  <MessageCircle className="h-4 w-4 text-emerald-600" />
                  <span>Une question sur les formules ? WhatsApp direct</span>
                </a>
              </div>

              {/* Carte Expédition assurée 58 Wilayas */}
              <div className="flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-white p-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <ShieldCheck className="h-4.5 w-4.5" />
                </span>
                <div>
                  <h3 className="text-xs font-extrabold text-[#0B1528]">
                    Expédition assurée dans les 58 Wilayas
                  </h3>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                    Du Nord au Grand Sud, nos transporteurs partenaires spécialisés
                    acheminent vos gros appareils sous assurance intégrale.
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
          aria-label="Validation de commande"
        >
          <div
            className="fixed inset-0 bg-slate-900/55 backdrop-blur-xs"
            onClick={() => setCheckoutFormula(null)}
          />
          <div className="relative z-10 w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setCheckoutFormula(null)}
              aria-label="Fermer"
              className="absolute right-4 top-4 rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            {orderSubmitted ? (
              <div className="py-6 text-center space-y-3">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-extrabold text-[#0B1528]">
                  Demande enregistrée avec succès !
                </h3>
                <p className="text-sm text-slate-600">
                  Merci <strong>{customerName}</strong>. Un conseiller Électroménager Monde
                  vous contactera au <strong>{customerPhone}</strong> pour confirmer la
                  livraison vers <strong>{customerWilaya}</strong>.
                </p>
                <button
                  type="button"
                  onClick={() => setCheckoutFormula(null)}
                  className="mt-4 rounded-xl bg-emerald-600 px-6 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
                >
                  Fermer
                </button>
              </div>
            ) : (
              <form onSubmit={handleConfirmOrder} className="space-y-4">
                <div>
                  <span className="rounded-md bg-emerald-600 px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-white">
                    FORMULE {checkoutFormula}
                  </span>
                  <h3 className="mt-2 text-lg font-extrabold text-[#0B1528]">
                    {checkoutFormula === 1
                      ? "Finaliser votre commande Cash"
                      : checkoutFormula === 2
                      ? "Confirmer votre réservation avec Avance"
                      : "Déposer votre demande Facilité 3 mois"}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Montant concerné :{" "}
                    <strong className="text-[#0B1528]">
                      {formatPriceDA(
                        checkoutFormula === 1
                          ? cashTotal
                          : checkoutFormula === 2
                          ? advanceDepositTotal
                          : installmentTotal
                      )}
                    </strong>
                  </p>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Nom et prénom *
                    </label>
                    <input
                      required
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Ex : Amine Benali"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Téléphone (Algérie) *
                      </label>
                      <input
                        required
                        type="tel"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="0550 00 00 00"
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Wilaya de livraison *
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
                        <option>Autre Wilaya (58 Wilayas)</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Adresse complète *
                    </label>
                    <input
                      required
                      type="text"
                      value={customerAddress}
                      onChange={(e) => setCustomerAddress(e.target.value)}
                      placeholder="Commune, quartier, repère..."
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white hover:bg-emerald-700 cursor-pointer"
                >
                  Confirmer ma demande
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

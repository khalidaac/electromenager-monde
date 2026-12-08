"use client";

import React, { useMemo, useRef, useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  AlertTriangle,
  Award,
  Bell,
  Boxes,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  ExternalLink,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Percent,
  Search,
  Settings,
  ShoppingBag,
  Users,
  X,
} from "lucide-react";
import { useAdmin } from "@/lib/admin/AdminContext";
import { useAdminI18n } from "@/lib/admin/AdminI18nContext";
import { formatLocalizedPriceDA, localizeProduct } from "@/lib/i18n/localize";
import { getStockLevel } from "@/lib/admin/utils";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
  badgeTone?: "emerald" | "amber" | "rose";
}

export function AdminShell({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations("Admin");
  const tShell = useTranslations("Admin.shell");
  const tSupa = useTranslations("Admin.supabase");
  const { adminLocale } = useAdminI18n();
  const {
    signOut,
    orders,
    products,
    customers,
    notifications,
    supabaseStatus,
    toastMessage,
    clearToast,
  } = useAdmin();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (searchRef.current && !searchRef.current.contains(target)) setSearchOpen(false);
      if (notifRef.current && !notifRef.current.contains(target)) setNotifOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const pendingOrdersCount = useMemo(
    () => orders.filter((o) => o.status === "en_attente").length,
    [orders]
  );

  const stockAlertsCount = useMemo(
    () => products.filter((p) => getStockLevel(p) !== "ok").length,
    [products]
  );

  const navItems: NavItem[] = [
    { label: t("overview"), href: "/admin", icon: LayoutDashboard },
    {
      label: t("orders"),
      href: "/admin/commandes",
      icon: ShoppingBag,
      badge: pendingOrdersCount || undefined,
      badgeTone: "amber",
    },
    { label: t("products"), href: "/admin/produits", icon: Package },
    { label: t("categories"), href: "/admin/categories", icon: FolderTree },
    { label: t("brands"), href: "/admin/marques", icon: Award },
    { label: t("customers"), href: "/admin/clients", icon: Users },
    { label: t("promotions"), href: "/admin/promotions", icon: Percent },
    {
      label: t("stocks"),
      href: "/admin/stocks",
      icon: Boxes,
      badge: stockAlertsCount || undefined,
      badgeTone: "rose",
    },
    { label: t("payments"), href: "/admin/paiements", icon: CreditCard },
    { label: t("settings"), href: "/admin/parametres", icon: Settings },
  ];

  const searchHits = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return { orders: [], products: [], customers: [] };
    return {
      orders: orders
        .filter(
          (o) =>
            o.reference.toLowerCase().includes(q) ||
            o.customer.fullName.toLowerCase().includes(q) ||
            (o.customer.email ?? "").toLowerCase().includes(q) ||
            o.customer.phone.toLowerCase().includes(q) ||
            o.customer.wilaya.toLowerCase().includes(q)
        )
        .slice(0, 4),
      products: products
        .filter((p) => {
          const localized = localizeProduct(p, adminLocale);
          return (
            p.name.toLowerCase().includes(q) ||
            localized.name.toLowerCase().includes(q) ||
            p.sku.toLowerCase().includes(q) ||
            p.brand.toLowerCase().includes(q)
          );
        })
        .slice(0, 4),
      customers: customers
        .filter(
          (c) =>
            c.fullName.toLowerCase().includes(q) ||
            (c.email ?? "").toLowerCase().includes(q) ||
            c.phone.toLowerCase().includes(q)
        )
        .slice(0, 3),
    };
  }, [globalSearch, orders, products, customers, adminLocale]);

  const totalSearchHits =
    searchHits.orders.length + searchHits.products.length + searchHits.customers.length;

  const isActiveRoute = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname === href || pathname?.startsWith(`${href}/`);
  };

  const renderSidebarContent = (isMobile = false) => {
    const isCompact = collapsed && !isMobile;
    return (
      <div className="relative flex h-full flex-col bg-gradient-to-b from-[#081326] via-[#0B1B31] to-[#081326] text-slate-300">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-400/80 to-transparent"
        />
        {/* Logo + toggle */}
        <div
          className={`flex h-16 items-center border-b border-white/10 px-3.5 ${
            isCompact ? "justify-center gap-1" : "justify-between gap-2"
          }`}
        >
          {isCompact ? (
            <Link
              href="/admin"
              title="Électroménager Monde"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white p-1 shadow-xs"
            >
              <img
                src="https://ik.imagekit.io/vcnui50e1l/images/logo-em.png"
                alt="Électroménager Monde"
                className="h-full w-auto object-contain"
              />
            </Link>
          ) : (
            <Link href="/admin" className="flex items-center gap-2.5 min-w-0 group">
              <div className="flex h-9 shrink-0 items-center justify-center rounded-xl bg-white px-2 py-1 shadow-xs transition-transform duration-200 group-hover:scale-105">
                <img
                  src="https://ik.imagekit.io/vcnui50e1l/images/logo-em.png"
                  alt="Électroménager Monde"
                  className="h-7 w-auto object-contain"
                />
              </div>
              <div className="min-w-0">
                <p className="truncate text-[14px] font-extrabold tracking-tight text-white leading-tight" dir="ltr">
                  Électroménager<span className="text-emerald-400">Monde</span>
                </p>
                <p className="truncate text-[9px] font-semibold uppercase tracking-wider text-emerald-400/90">
                  {tShell("adminBadge")}
                </p>
              </div>
            </Link>
          )}

          {isMobile ? (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label={tShell("closeNav")}
              className="shrink-0 rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCollapsed((v) => !v)}
              aria-label={collapsed ? tShell("expandMenu") : tShell("collapseMenu")}
              className="hidden lg:inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 transition-colors hover:bg-white/15 hover:text-white cursor-pointer"
            >
              {collapsed ? (
                <ChevronRight className="h-4 w-4 rtl:rotate-180" />
              ) : (
                <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
              )}
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-0.5 overflow-y-auto px-2.5 py-2.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActiveRoute(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                title={isCompact ? item.label : undefined}
                className={`group flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-semibold transition-all ${
                  active
                    ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/20"
                    : "text-slate-300 hover:bg-white/[0.07] hover:text-white"
                } ${isCompact ? "justify-center px-2" : ""}`}
              >
                <Icon
                  className={`h-4.5 w-4.5 shrink-0 ${
                    active ? "text-white" : "text-slate-400 group-hover:text-emerald-400"
                  }`}
                />
                {!isCompact && <span className="flex-1 truncate">{item.label}</span>}
                {!isCompact && item.badge !== undefined && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                      item.badgeTone === "rose"
                        ? "bg-rose-500/20 text-rose-300"
                        : "bg-amber-500/20 text-amber-300"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer Sidebar */}
        <div className="border-t border-white/10 p-3 space-y-2">
          <Link
            href={`/${adminLocale}`}
            target="_blank"
            title={tShell("openPublicStore")}
            className={`flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 transition-colors hover:bg-white/10 ${
              isCompact ? "justify-center px-2" : ""
            }`}
          >
            <ExternalLink className="h-4 w-4 shrink-0 text-emerald-400 rtl:-scale-x-100" />
            {!isCompact && <span>{t("viewStorefront")}</span>}
          </Link>

          <button
            type="button"
            onClick={async () => {
              await signOut();
              router.replace("/admin/connexion");
            }}
            title={t("logout")}
            className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-rose-300 transition-colors hover:bg-rose-500/15 cursor-pointer ${
              isCompact ? "justify-center px-2" : ""
            }`}
          >
            <LogOut className="h-4 w-4 shrink-0 rtl:rotate-180" />
            {!isCompact && <span>{t("logout")}</span>}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] text-slate-900">
      {/* Sidebar Desktop */}
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-200 ${
          collapsed ? "w-[72px]" : "w-60"
        }`}
      >
        <div className="sticky top-0 h-screen">{renderSidebarContent(false)}</div>
      </aside>

      {/* Drawer Mobile */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-full w-72 shadow-2xl">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Colonne principale */}
      <div className="flex min-w-0 flex-1 flex-col overflow-x-hidden">
        {/* Header Admin */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label={tShell("openMenu")}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Recherche globale */}
            <div ref={searchRef} className="relative w-full max-w-md">
              <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={globalSearch}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setGlobalSearch(e.target.value);
                  setSearchOpen(true);
                }}
                placeholder={tShell("searchPlaceholder")}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 ps-9 pe-3 text-xs sm:text-sm text-[#0B1528] placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none"
              />

              {searchOpen && globalSearch.trim().length > 0 && (
                <div className="absolute start-0 end-0 top-full mt-2 z-40 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl">
                  {totalSearchHits === 0 ? (
                    <p className="py-3 text-center text-xs text-slate-500">
                      {tShell("noSearchResults", { query: globalSearch })}
                    </p>
                  ) : (
                    <div className="space-y-3 max-h-80 overflow-y-auto">
                      {searchHits.orders.length > 0 && (
                        <div>
                          <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            {tShell("ordersGroup")}
                          </p>
                          {searchHits.orders.map((o) => (
                            <button
                              key={o.id}
                              type="button"
                              onClick={() => {
                                setSearchOpen(false);
                                router.push(`/admin/commandes?q=${encodeURIComponent(o.reference)}`);
                              }}
                              className="mt-1 flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-start text-xs hover:bg-slate-50 cursor-pointer"
                            >
                              <span className="font-bold text-[#0B1528]">
                                <span dir="ltr">{o.reference}</span> — {o.customer.fullName}
                              </span>
                              <span className="font-bold text-emerald-600" dir="ltr">
                                {formatLocalizedPriceDA(o.totalDA, adminLocale)}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}

                      {searchHits.products.length > 0 && (
                        <div>
                          <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            {tShell("productsGroup")}
                          </p>
                          {searchHits.products.map((p) => {
                            const localized = localizeProduct(p, adminLocale);
                            return (
                              <button
                                key={p.id}
                                type="button"
                                onClick={() => {
                                  setSearchOpen(false);
                                  router.push(`/admin/produits?q=${encodeURIComponent(p.name)}`);
                                }}
                                className="mt-1 flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-start text-xs hover:bg-slate-50 cursor-pointer"
                              >
                                <span className="truncate font-semibold text-[#0B1528] pe-2">
                                  {localized.name}
                                </span>
                                <span className="shrink-0 font-bold text-slate-600" dir="ltr">
                                  {formatLocalizedPriceDA(p.priceDA, adminLocale)}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {searchHits.customers.length > 0 && (
                        <div>
                          <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            {tShell("customersGroup")}
                          </p>
                          {searchHits.customers.map((c) => (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() => {
                                setSearchOpen(false);
                                router.push(`/admin/clients?q=${encodeURIComponent(c.fullName)}`);
                              }}
                              className="mt-1 flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-start text-xs hover:bg-slate-50 cursor-pointer"
                            >
                              <span className="font-semibold text-[#0B1528]">{c.fullName}</span>
                              <span className="text-slate-500" dir="ltr">{c.phone}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Actions Header droite */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Statut synchronisation base de données */}
            <Link
              href="/admin/parametres"
              title={
                supabaseStatus === "connected"
                  ? tSupa("connected")
                  : supabaseStatus === "schema_missing"
                    ? tSupa("schemaMissing")
                    : supabaseStatus === "connecting"
                      ? tSupa("connecting")
                      : tSupa("offline")
              }
              className={`hidden xl:inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition-colors ${
                supabaseStatus === "connected"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                  : supabaseStatus === "schema_missing"
                    ? "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100"
                    : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  supabaseStatus === "connected"
                    ? "bg-emerald-500"
                    : supabaseStatus === "schema_missing"
                      ? "bg-amber-500"
                      : "bg-slate-400"
                }`}
              />
              <span>
                {supabaseStatus === "connected"
                  ? tSupa("connected")
                  : supabaseStatus === "schema_missing"
                    ? tSupa("schemaMissing")
                    : supabaseStatus === "connecting"
                      ? tSupa("connecting")
                      : tSupa("offline")}
              </span>
            </Link>

            <Link
              href={`/${adminLocale}`}
              target="_blank"
              title={tShell("openPublicStore")}
              className="hidden md:inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-[#0B1528] transition-colors hover:border-emerald-300 hover:bg-emerald-50/60"
            >
              <ExternalLink className="h-3.5 w-3.5 text-emerald-600 rtl:-scale-x-100" />
              <span>{t("viewStorefront")}</span>
            </Link>

            {/* Notifications */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                aria-label={t("notifications")}
                className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 cursor-pointer"
              >
                <Bell className="h-4.5 w-4.5" />
                {notifications.length > 0 && (
                  <span className="absolute -end-1 -top-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-extrabold text-white">
                    {notifications.length}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute end-0 top-full mt-2 w-80 sm:w-96 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl z-40">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 px-1">
                    <span className="text-xs font-extrabold text-[#0B1528]">
                      {tShell("alertsHeader", { count: notifications.length })}
                    </span>
                    <span className="text-[10px] font-semibold text-slate-400">
                      {tShell("realtimeLocal")}
                    </span>
                  </div>
                  <div className="mt-2 max-h-80 space-y-1.5 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="py-6 text-center text-xs text-slate-500">
                        {t("noNotifications")}
                      </p>
                    ) : (
                      notifications.map((n) => (
                        <Link
                          key={n.id}
                          href={n.href}
                          onClick={() => setNotifOpen(false)}
                          className="flex items-start gap-2.5 rounded-xl p-2.5 transition-colors hover:bg-slate-50"
                        >
                          <AlertTriangle
                            className={`mt-0.5 h-4 w-4 shrink-0 ${
                              n.severity === "danger"
                                ? "text-rose-500"
                                : n.severity === "warning"
                                  ? "text-amber-500"
                                  : "text-sky-500"
                            }`}
                          />
                          <div className="min-w-0">
                            <p className="truncate text-xs font-bold text-[#0B1528]">
                              {n.title}
                            </p>
                            <p className="truncate text-[11px] text-slate-500">
                              {n.description}
                            </p>
                          </div>
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Contenu principal */}
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6">
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-[#0B1528] sm:text-2xl">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-1 text-xs sm:text-sm text-slate-500">{subtitle}</p>
              )}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
          </div>

          {children}
        </main>
      </div>

      {/* Toast admin */}
      {toastMessage && (
        <div className="fixed bottom-5 end-5 z-50 flex items-center gap-2.5 rounded-2xl bg-[#0B1528] px-4 py-3 text-xs font-bold text-white shadow-xl">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={clearToast}
            aria-label={tShell("closeNotification")}
            className="ms-1 rounded-lg p-0.5 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

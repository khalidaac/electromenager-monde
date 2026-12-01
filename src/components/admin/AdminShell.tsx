"use client";

import React, { useMemo, useRef, useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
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
  RefreshCw,
  Search,
  Settings,
  ShoppingBag,
  Users,
  X,
} from "lucide-react";
import { useAdmin } from "@/lib/admin/AdminContext";
import { formatDA, getStockLevel } from "@/lib/admin/utils";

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
  const {
    session,
    signOut,
    orders,
    products,
    customers,
    notifications,
    toastMessage,
    clearToast,
    syncStorefrontOrders,
  } = useAdmin();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (searchRef.current && !searchRef.current.contains(target)) setSearchOpen(false);
      if (notifRef.current && !notifRef.current.contains(target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(target)) setProfileOpen(false);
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
    { label: "Vue d'ensemble", href: "/admin", icon: LayoutDashboard },
    {
      label: "Commandes",
      href: "/admin/commandes",
      icon: ShoppingBag,
      badge: pendingOrdersCount || undefined,
      badgeTone: "amber",
    },
    { label: "Produits", href: "/admin/produits", icon: Package },
    { label: "Catégories", href: "/admin/categories", icon: FolderTree },
    { label: "Marques", href: "/admin/marques", icon: Award },
    { label: "Clients", href: "/admin/clients", icon: Users },
    { label: "Promotions", href: "/admin/promotions", icon: Percent },
    {
      label: "Stocks",
      href: "/admin/stocks",
      icon: Boxes,
      badge: stockAlertsCount || undefined,
      badgeTone: "rose",
    },
    { label: "Paiements", href: "/admin/paiements", icon: CreditCard },
    { label: "Paramètres", href: "/admin/parametres", icon: Settings },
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
            o.customer.phone.toLowerCase().includes(q) ||
            o.customer.wilaya.toLowerCase().includes(q)
        )
        .slice(0, 4),
      products: products
        .filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.sku.toLowerCase().includes(q) ||
            p.brand.toLowerCase().includes(q)
        )
        .slice(0, 4),
      customers: customers
        .filter(
          (c) =>
            c.fullName.toLowerCase().includes(q) ||
            c.phone.toLowerCase().includes(q)
        )
        .slice(0, 3),
    };
  }, [globalSearch, orders, products, customers]);

  const totalSearchHits =
    searchHits.orders.length + searchHits.products.length + searchHits.customers.length;

  const isActiveRoute = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname === href || pathname?.startsWith(`${href}/`);
  };

  const renderSidebarContent = (isMobile = false) => {
    const isCompact = collapsed && !isMobile;
    return (
      <div className="flex h-full flex-col bg-[#0B1528] text-slate-300">
        {/* Logo + toggle */}
        <div
          className={`flex h-16 items-center border-b border-white/10 px-4 ${
            isCompact ? "justify-center" : "justify-between"
          }`}
        >
          {!isCompact && (
            <Link href="/admin" className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white p-1 shadow-xs">
                <img
                  src="/images/logo-em.png"
                  alt="Électroménager Monde"
                  className="h-full w-auto object-contain"
                />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-extrabold text-white">
                  Électroménager<span className="text-emerald-400">Monde</span>
                </p>
                <p className="truncate text-[10px] font-semibold uppercase tracking-wider text-emerald-400/90">
                  Back-Office Admin
                </p>
              </div>
            </Link>
          )}

          {isMobile ? (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Fermer la navigation"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCollapsed((v) => !v)}
              aria-label={collapsed ? "Déplier le menu" : "Réduire le menu"}
              className="hidden lg:inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 transition-colors hover:bg-white/15 hover:text-white cursor-pointer"
            >
              {collapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActiveRoute(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                title={isCompact ? item.label : undefined}
                className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all ${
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
            href="/"
            target="_blank"
            title="Ouvrir la boutique publique"
            className={`flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 transition-colors hover:bg-white/10 ${
              isCompact ? "justify-center px-2" : ""
            }`}
          >
            <ExternalLink className="h-4 w-4 shrink-0 text-emerald-400" />
            {!isCompact && <span>Voir la boutique</span>}
          </Link>

          <button
            type="button"
            onClick={async () => {
              await signOut();
              router.replace("/admin/connexion");
            }}
            title="Déconnexion"
            className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-rose-300 transition-colors hover:bg-rose-500/15 cursor-pointer ${
              isCompact ? "justify-center px-2" : ""
            }`}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!isCompact && <span>Se déconnecter</span>}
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
          collapsed ? "w-20" : "w-64"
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
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Header Admin */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Ouvrir le menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Recherche globale */}
            <div ref={searchRef} className="relative w-full max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={globalSearch}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setGlobalSearch(e.target.value);
                  setSearchOpen(true);
                }}
                placeholder="Rechercher une commande, un produit, un client..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs sm:text-sm text-[#0B1528] placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none"
              />

              {searchOpen && globalSearch.trim().length > 0 && (
                <div className="absolute left-0 right-0 top-full mt-2 z-40 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl">
                  {totalSearchHits === 0 ? (
                    <p className="py-3 text-center text-xs text-slate-500">
                      Aucun résultat pour « {globalSearch} ».
                    </p>
                  ) : (
                    <div className="space-y-3 max-h-80 overflow-y-auto">
                      {searchHits.orders.length > 0 && (
                        <div>
                          <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Commandes
                          </p>
                          {searchHits.orders.map((o) => (
                            <button
                              key={o.id}
                              type="button"
                              onClick={() => {
                                setSearchOpen(false);
                                router.push(`/admin/commandes?q=${encodeURIComponent(o.reference)}`);
                              }}
                              className="mt-1 flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs hover:bg-slate-50 cursor-pointer"
                            >
                              <span className="font-bold text-[#0B1528]">
                                {o.reference} — {o.customer.fullName}
                              </span>
                              <span className="font-bold text-emerald-600">
                                {formatDA(o.totalDA)}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}

                      {searchHits.products.length > 0 && (
                        <div>
                          <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Produits
                          </p>
                          {searchHits.products.map((p) => (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => {
                                setSearchOpen(false);
                                router.push(`/admin/produits?q=${encodeURIComponent(p.name)}`);
                              }}
                              className="mt-1 flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs hover:bg-slate-50 cursor-pointer"
                            >
                              <span className="truncate font-semibold text-[#0B1528] pr-2">
                                {p.name}
                              </span>
                              <span className="shrink-0 font-bold text-slate-600">
                                {formatDA(p.priceDA)}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}

                      {searchHits.customers.length > 0 && (
                        <div>
                          <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Clients
                          </p>
                          {searchHits.customers.map((c) => (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() => {
                                setSearchOpen(false);
                                router.push(`/admin/clients?q=${encodeURIComponent(c.fullName)}`);
                              }}
                              className="mt-1 flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs hover:bg-slate-50 cursor-pointer"
                            >
                              <span className="font-semibold text-[#0B1528]">{c.fullName}</span>
                              <span className="text-slate-500">{c.phone}</span>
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
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => syncStorefrontOrders()}
              title="Synchroniser les commandes passées sur la boutique"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-emerald-50 hover:border-emerald-200 hover:text-emerald-700 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Sync boutique</span>
            </button>

            <span className="hidden md:inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
              Mode Démo Local
            </span>

            {/* Notifications */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                aria-label="Notifications"
                className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 cursor-pointer"
              >
                <Bell className="h-4.5 w-4.5" />
                {notifications.length > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-extrabold text-white">
                    {notifications.length}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl z-40">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 px-1">
                    <span className="text-xs font-extrabold text-[#0B1528]">
                      Alertes &amp; Notifications ({notifications.length})
                    </span>
                    <span className="text-[10px] font-semibold text-slate-400">
                      Temps réel local
                    </span>
                  </div>
                  <div className="mt-2 max-h-80 space-y-1.5 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="py-6 text-center text-xs text-slate-500">
                        Aucune alerte en cours.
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

            {/* Profil Admin */}
            <div ref={profileRef} className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((v) => !v)}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white py-1 pl-1.5 pr-2.5 transition-colors hover:bg-slate-50 cursor-pointer"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0B1528] text-xs font-extrabold text-emerald-400">
                  EM
                </div>
                <div className="hidden sm:block text-left leading-tight">
                  <p className="text-xs font-bold text-[#0B1528]">
                    {session?.name ?? "Admin"}
                  </p>
                  <p className="text-[10px] text-slate-500">{session?.role ?? "Démo"}</p>
                </div>
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-full mt-2 w-60 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl z-40">
                  <div className="border-b border-slate-100 px-3 py-2">
                    <p className="text-xs font-bold text-[#0B1528]">
                      {session?.name}
                    </p>
                    <p className="truncate text-[11px] text-slate-500">
                      {session?.email}
                    </p>
                  </div>
                  <div className="mt-1 space-y-1">
                    <Link
                      href="/admin/parametres"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Settings className="h-3.5 w-3.5 text-slate-400" />
                      Paramètres boutique
                    </Link>
                    <button
                      type="button"
                      onClick={async () => {
                        setProfileOpen(false);
                        await signOut();
                        router.replace("/admin/connexion");
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Se déconnecter
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Contenu principal */}
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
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
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-2xl bg-[#0B1528] px-4 py-3 text-xs font-bold text-white shadow-xl">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={clearToast}
            aria-label="Fermer la notification"
            className="ml-1 rounded-lg p-0.5 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

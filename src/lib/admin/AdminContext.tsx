"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { adminAuthService } from "./auth";
import { adminRepository } from "./repository";
import { createInitialAdminSnapshot } from "./seed";
import type {
  AdminBrand,
  AdminCategory,
  AdminCustomer,
  AdminDatabaseSnapshot,
  AdminNotification,
  AdminOrder,
  AdminOrderStatus,
  AdminPaymentStatus,
  AdminProduct,
  AdminPromotion,
  AdminSession,
  AdminSettings,
  AdminSubCategory,
} from "./types";
import { getStockLevel, slugifyFR } from "./utils";

interface AdminContextValue {
  ready: boolean;
  session: AdminSession | null;
  orders: AdminOrder[];
  products: AdminProduct[];
  categories: AdminCategory[];
  brands: AdminBrand[];
  promotions: AdminPromotion[];
  customers: AdminCustomer[];
  settings: AdminSettings;
  notifications: AdminNotification[];
  toastMessage: string | null;
  clearToast: () => void;
  // Auth
  signIn: (
    email: string,
    password: string
  ) => Promise<{ ok: true; session: AdminSession } | { ok: false; error: string }>;
  signInDemo: () => Promise<void>;
  signOut: () => Promise<void>;
  // Orders
  createOrder: (
    payload: Omit<AdminOrder, "id" | "createdAtISO" | "updatedAtISO">
  ) => AdminOrder;
  updateOrderStatus: (orderId: string, status: AdminOrderStatus) => void;
  updateOrderPayment: (
    orderId: string,
    paidDA: number,
    paymentStatus: AdminPaymentStatus,
    installmentPaidMonths?: number
  ) => void;
  updateOrderNotes: (orderId: string, notes: string) => void;
  deleteOrder: (orderId: string) => void;
  syncStorefrontOrders: () => number;
  // Products & Stocks
  createProduct: (
    payload: Omit<AdminProduct, "id" | "updatedAtISO">
  ) => AdminProduct;
  updateProduct: (productId: string, patch: Partial<AdminProduct>) => void;
  deleteProduct: (productId: string) => void;
  duplicateProduct: (productId: string) => AdminProduct | null;
  adjustStock: (productId: string, nextQuantity: number) => void;
  // Categories
  createCategory: (
    payload: Omit<AdminCategory, "id" | "updatedAtISO" | "productCount">
  ) => AdminCategory;
  updateCategory: (categoryId: string, patch: Partial<AdminCategory>) => void;
  deleteCategory: (categoryId: string) => void;
  addSubCategory: (categoryId: string, name: string) => void;
  removeSubCategory: (categoryId: string, subId: string) => void;
  // Brands
  createBrand: (payload: Omit<AdminBrand, "id" | "updatedAtISO">) => AdminBrand;
  updateBrand: (brandId: string, patch: Partial<AdminBrand>) => void;
  deleteBrand: (brandId: string) => void;
  // Customers
  createCustomer: (
    payload: Omit<AdminCustomer, "id" | "createdAtISO">
  ) => AdminCustomer;
  updateCustomer: (customerId: string, patch: Partial<AdminCustomer>) => void;
  deleteCustomer: (customerId: string) => void;
  // Promotions
  createPromotion: (payload: Omit<AdminPromotion, "id" | "slug">) => AdminPromotion;
  updatePromotion: (promoId: string, patch: Partial<AdminPromotion>) => void;
  deletePromotion: (promoId: string) => void;
  togglePromotionActive: (promoId: string) => void;
  // Settings & System
  updateSettings: (patch: Partial<AdminSettings>) => void;
  resetDemoData: () => void;
  exportSnapshotJson: () => string;
  importSnapshotJson: (raw: string) => boolean;
}

const AdminContext = createContext<AdminContextValue | undefined>(undefined);

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [session, setSession] = useState<AdminSession | null>(null);
  const [snapshot, setSnapshot] = useState<AdminDatabaseSnapshot>(() =>
    createInitialAdminSnapshot()
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    setSession(adminAuthService.getSession());
    setSnapshot(adminRepository.loadSnapshot());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 3200);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const commit = useCallback(
    (updater: (prev: AdminDatabaseSnapshot) => AdminDatabaseSnapshot, toast?: string) => {
      setSnapshot((prev) => {
        const next = updater(prev);
        adminRepository.saveSnapshot(next);
        return next;
      });
      if (toast) setToastMessage(toast);
    },
    []
  );

  // --- Auth ---
  const signIn = useCallback(async (email: string, password: string) => {
    const res = await adminAuthService.signIn(email, password);
    if (res.ok) {
      setSession(res.session);
      setToastMessage("Connexion administrateur réussie");
    }
    return res;
  }, []);

  const signInDemo = useCallback(async () => {
    const nextSession = await adminAuthService.signInDemo();
    setSession(nextSession);
    setToastMessage("Session de démonstration activée");
  }, []);

  const signOut = useCallback(async () => {
    await adminAuthService.signOut();
    setSession(null);
  }, []);

  // --- Orders ---
  const createOrder = useCallback(
    (payload: Omit<AdminOrder, "id" | "createdAtISO" | "updatedAtISO">): AdminOrder => {
      const now = new Date().toISOString();
      const order: AdminOrder = {
        ...payload,
        id: `ord-${Date.now()}`,
        createdAtISO: now,
        updatedAtISO: now,
      };
      commit((prev) => {
        const cleanPhone = order.customer.phone.replace(/\s+/g, "");
        const hasCustomer = prev.customers.some(
          (c) => c.phone.replace(/\s+/g, "") === cleanPhone
        );
        const nextCustomers = hasCustomer
          ? prev.customers
          : [
              {
                id: `cust-${cleanPhone || Date.now()}`,
                fullName: order.customer.fullName,
                phone: order.customer.phone,
                wilaya: order.customer.wilaya,
                commune: order.customer.commune,
                address: order.customer.address,
                createdAtISO: now,
                isDemo: order.isDemo,
              },
              ...prev.customers,
            ];
        return {
          ...prev,
          orders: [order, ...prev.orders],
          customers: nextCustomers,
        };
      }, `Commande ${order.reference} créée`);
      return order;
    },
    [commit]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: AdminOrderStatus) => {
      commit(
        (prev) => ({
          ...prev,
          orders: prev.orders.map((o) => {
            if (o.id !== orderId) return o;
            const autoPaid =
              status === "livree"
                ? {
                    paidDA: o.totalDA,
                    remainingDA: 0,
                    paymentStatus: "paye" as AdminPaymentStatus,
                  }
                : {};
            return {
              ...o,
              status,
              ...autoPaid,
              updatedAtISO: new Date().toISOString(),
            };
          }),
        }),
        "Statut de la commande mis à jour"
      );
    },
    [commit]
  );

  const updateOrderPayment = useCallback(
    (
      orderId: string,
      paidDA: number,
      paymentStatus: AdminPaymentStatus,
      installmentPaidMonths?: number
    ) => {
      commit(
        (prev) => ({
          ...prev,
          orders: prev.orders.map((o) => {
            if (o.id !== orderId) return o;
            const clampedPaid = Math.max(0, Math.min(o.totalDA, Math.round(paidDA)));
            return {
              ...o,
              paidDA: clampedPaid,
              remainingDA: Math.max(0, o.totalDA - clampedPaid),
              paymentStatus,
              ...(installmentPaidMonths !== undefined ? { installmentPaidMonths } : {}),
              updatedAtISO: new Date().toISOString(),
            };
          }),
        }),
        "Suivi de paiement enregistré"
      );
    },
    [commit]
  );

  const updateOrderNotes = useCallback(
    (orderId: string, notes: string) => {
      commit(
        (prev) => ({
          ...prev,
          orders: prev.orders.map((o) =>
            o.id === orderId ? { ...o, notes, updatedAtISO: new Date().toISOString() } : o
          ),
        }),
        "Note interne sauvegardée"
      );
    },
    [commit]
  );

  const deleteOrder = useCallback(
    (orderId: string) => {
      commit(
        (prev) => ({
          ...prev,
          orders: prev.orders.filter((o) => o.id !== orderId),
        }),
        "Commande supprimée de l'historique"
      );
    },
    [commit]
  );

  const syncStorefrontOrders = useCallback(() => {
    let added = 0;
    commit((prev) => {
      const synced = adminRepository.syncStorefrontOrders(prev.orders);
      added = synced.length - prev.orders.length;
      if (added <= 0) return prev;
      return { ...prev, orders: synced };
    });
    setToastMessage(
      added > 0
        ? `${added} nouvelle(s) commande(s) boutique synchronisée(s)`
        : "Aucune nouvelle commande boutique en attente"
    );
    return added;
  }, [commit]);

  // --- Products & Stocks ---
  const createProduct = useCallback(
    (payload: Omit<AdminProduct, "id" | "updatedAtISO">): AdminProduct => {
      const now = new Date().toISOString();
      const baseSlug = payload.slug ? slugifyFR(payload.slug) : slugifyFR(payload.name);
      const product: AdminProduct = {
        ...payload,
        id: `prod-${Date.now()}`,
        slug: `${baseSlug}-${String(Date.now()).slice(-4)}`,
        inStock: payload.stockQuantity > 0,
        updatedAtISO: now,
      };
      commit(
        (prev) => ({
          ...prev,
          products: [product, ...prev.products],
        }),
        `Produit « ${product.name} » ajouté`
      );
      return product;
    },
    [commit]
  );

  const updateProduct = useCallback(
    (productId: string, patch: Partial<AdminProduct>) => {
      commit(
        (prev) => ({
          ...prev,
          products: prev.products.map((p) => {
            if (p.id !== productId) return p;
            const nextStock =
              patch.stockQuantity !== undefined ? patch.stockQuantity : p.stockQuantity;
            return {
              ...p,
              ...patch,
              inStock: patch.inStock !== undefined ? patch.inStock : nextStock > 0,
              updatedAtISO: new Date().toISOString(),
            };
          }),
        }),
        "Produit mis à jour"
      );
    },
    [commit]
  );

  const deleteProduct = useCallback(
    (productId: string) => {
      commit(
        (prev) => ({
          ...prev,
          products: prev.products.filter((p) => p.id !== productId),
        }),
        "Produit supprimé du catalogue"
      );
    },
    [commit]
  );

  const duplicateProduct = useCallback(
    (productId: string): AdminProduct | null => {
      const source = snapshot.products.find((p) => p.id === productId);
      if (!source) return null;
      const now = new Date().toISOString();
      const copy: AdminProduct = {
        ...source,
        id: `prod-${Date.now()}`,
        slug: `${source.slug}-copie-${String(Date.now()).slice(-4)}`,
        sku: `${source.sku}-CP`,
        name: `${source.name} (Copie)`,
        updatedAtISO: now,
      };
      commit(
        (prev) => ({
          ...prev,
          products: [copy, ...prev.products],
        }),
        `Produit dupliqué : ${copy.name}`
      );
      return copy;
    },
    [commit, snapshot.products]
  );

  const adjustStock = useCallback(
    (productId: string, nextQuantity: number) => {
      const clamped = Math.max(0, Math.round(nextQuantity));
      commit(
        (prev) => ({
          ...prev,
          products: prev.products.map((p) =>
            p.id === productId
              ? {
                  ...p,
                  stockQuantity: clamped,
                  inStock: clamped > 0,
                  updatedAtISO: new Date().toISOString(),
                }
              : p
          ),
        }),
        "Stock mis à jour"
      );
    },
    [commit]
  );

  // --- Categories ---
  const createCategory = useCallback(
    (
      payload: Omit<AdminCategory, "id" | "updatedAtISO" | "productCount">
    ): AdminCategory => {
      const cat: AdminCategory = {
        ...payload,
        id: `cat-${Date.now()}`,
        slug: payload.slug ? slugifyFR(payload.slug) : slugifyFR(payload.name),
        productCount: 0,
        updatedAtISO: new Date().toISOString(),
      };
      commit(
        (prev) => ({
          ...prev,
          categories: [cat, ...prev.categories],
        }),
        `Catégorie « ${cat.name} » créée`
      );
      return cat;
    },
    [commit]
  );

  const updateCategory = useCallback(
    (categoryId: string, patch: Partial<AdminCategory>) => {
      commit(
        (prev) => ({
          ...prev,
          categories: prev.categories.map((c) =>
            c.id === categoryId
              ? { ...c, ...patch, updatedAtISO: new Date().toISOString() }
              : c
          ),
        }),
        "Catégorie mise à jour"
      );
    },
    [commit]
  );

  const deleteCategory = useCallback(
    (categoryId: string) => {
      commit(
        (prev) => ({
          ...prev,
          categories: prev.categories.filter((c) => c.id !== categoryId),
        }),
        "Catégorie supprimée"
      );
    },
    [commit]
  );

  const addSubCategory = useCallback(
    (categoryId: string, name: string) => {
      const clean = name.trim();
      if (!clean) return;
      const newSub: AdminSubCategory = {
        id: `sub-${Date.now()}`,
        slug: slugifyFR(clean),
        name: clean,
      };
      commit(
        (prev) => ({
          ...prev,
          categories: prev.categories.map((c) =>
            c.id === categoryId
              ? {
                  ...c,
                  subCategories: [...c.subCategories, newSub],
                  updatedAtISO: new Date().toISOString(),
                }
              : c
          ),
        }),
        `Sous-catégorie « ${clean} » ajoutée`
      );
    },
    [commit]
  );

  const removeSubCategory = useCallback(
    (categoryId: string, subId: string) => {
      commit(
        (prev) => ({
          ...prev,
          categories: prev.categories.map((c) =>
            c.id === categoryId
              ? {
                  ...c,
                  subCategories: c.subCategories.filter((s) => s.id !== subId),
                  updatedAtISO: new Date().toISOString(),
                }
              : c
          ),
        }),
        "Sous-catégorie retirée"
      );
    },
    [commit]
  );

  // --- Brands ---
  const createBrand = useCallback(
    (payload: Omit<AdminBrand, "id" | "updatedAtISO">): AdminBrand => {
      const brand: AdminBrand = {
        ...payload,
        id: `brand-${Date.now()}`,
        slug: payload.slug ? slugifyFR(payload.slug) : slugifyFR(payload.displayName),
        updatedAtISO: new Date().toISOString(),
      };
      commit(
        (prev) => ({
          ...prev,
          brands: [brand, ...prev.brands],
        }),
        `Marque « ${brand.displayName} » ajoutée`
      );
      return brand;
    },
    [commit]
  );

  const updateBrand = useCallback(
    (brandId: string, patch: Partial<AdminBrand>) => {
      commit(
        (prev) => ({
          ...prev,
          brands: prev.brands.map((b) =>
            b.id === brandId
              ? { ...b, ...patch, updatedAtISO: new Date().toISOString() }
              : b
          ),
        }),
        "Marque mise à jour"
      );
    },
    [commit]
  );

  const deleteBrand = useCallback(
    (brandId: string) => {
      commit(
        (prev) => ({
          ...prev,
          brands: prev.brands.filter((b) => b.id !== brandId),
        }),
        "Marque supprimée"
      );
    },
    [commit]
  );

  // --- Customers ---
  const createCustomer = useCallback(
    (payload: Omit<AdminCustomer, "id" | "createdAtISO">): AdminCustomer => {
      const customer: AdminCustomer = {
        ...payload,
        id: `cust-${Date.now()}`,
        createdAtISO: new Date().toISOString(),
      };
      commit(
        (prev) => ({
          ...prev,
          customers: [customer, ...prev.customers],
        }),
        `Client « ${customer.fullName} » enregistré`
      );
      return customer;
    },
    [commit]
  );

  const updateCustomer = useCallback(
    (customerId: string, patch: Partial<AdminCustomer>) => {
      commit(
        (prev) => ({
          ...prev,
          customers: prev.customers.map((c) =>
            c.id === customerId ? { ...c, ...patch } : c
          ),
        }),
        "Fiche client mise à jour"
      );
    },
    [commit]
  );

  const deleteCustomer = useCallback(
    (customerId: string) => {
      commit(
        (prev) => ({
          ...prev,
          customers: prev.customers.filter((c) => c.id !== customerId),
        }),
        "Client supprimé"
      );
    },
    [commit]
  );

  // --- Promotions ---
  const createPromotion = useCallback(
    (payload: Omit<AdminPromotion, "id" | "slug">): AdminPromotion => {
      const promo: AdminPromotion = {
        ...payload,
        id: `promo-${Date.now()}`,
        slug: `${slugifyFR(payload.title)}-${String(Date.now()).slice(-4)}`,
      };
      commit(
        (prev) => ({
          ...prev,
          promotions: [promo, ...prev.promotions],
        }),
        `Offre promotionnelle « ${promo.title} » créée`
      );
      return promo;
    },
    [commit]
  );

  const updatePromotion = useCallback(
    (promoId: string, patch: Partial<AdminPromotion>) => {
      commit(
        (prev) => ({
          ...prev,
          promotions: prev.promotions.map((pr) =>
            pr.id === promoId ? { ...pr, ...patch } : pr
          ),
        }),
        "Promotion mise à jour"
      );
    },
    [commit]
  );

  const deletePromotion = useCallback(
    (promoId: string) => {
      commit(
        (prev) => ({
          ...prev,
          promotions: prev.promotions.filter((pr) => pr.id !== promoId),
        }),
        "Promotion supprimée"
      );
    },
    [commit]
  );

  const togglePromotionActive = useCallback(
    (promoId: string) => {
      commit(
        (prev) => ({
          ...prev,
          promotions: prev.promotions.map((pr) =>
            pr.id === promoId ? { ...pr, active: !pr.active } : pr
          ),
        }),
        "Statut de la promotion modifié"
      );
    },
    [commit]
  );

  // --- Settings & System ---
  const updateSettings = useCallback(
    (patch: Partial<AdminSettings>) => {
      commit(
        (prev) => ({
          ...prev,
          settings: { ...prev.settings, ...patch },
        }),
        "Paramètres de la boutique enregistrés"
      );
    },
    [commit]
  );

  const resetDemoData = useCallback(() => {
    const fresh = adminRepository.resetToSeed();
    setSnapshot(fresh);
    setToastMessage("Données administratives réinitialisées");
  }, []);

  const exportSnapshotJson = useCallback(() => {
    return JSON.stringify(snapshot, null, 2);
  }, [snapshot]);

  const importSnapshotJson = useCallback((raw: string): boolean => {
    try {
      const parsed = JSON.parse(raw) as AdminDatabaseSnapshot;
      if (!parsed || !Array.isArray(parsed.products) || !Array.isArray(parsed.orders)) {
        return false;
      }
      adminRepository.saveSnapshot(parsed);
      setSnapshot(parsed);
      setToastMessage("Sauvegarde importée avec succès");
      return true;
    } catch {
      return false;
    }
  }, []);

  // --- Notifications dynamiques ---
  const notifications = useMemo<AdminNotification[]>(() => {
    const list: AdminNotification[] = [];
    for (const order of snapshot.orders) {
      if (order.status === "en_attente") {
        list.push({
          id: `notif-ord-${order.id}`,
          title: `Commande à confirmer : ${order.reference}`,
          description: `${order.customer.fullName} • ${order.customer.wilaya}`,
          severity: "warning",
          href: "/admin/commandes",
          createdAtISO: order.createdAtISO,
        });
      }
    }
    for (const product of snapshot.products) {
      const lvl = getStockLevel(product);
      if (lvl === "out") {
        list.push({
          id: `notif-out-${product.id}`,
          title: `Rupture de stock : ${product.name}`,
          description: `SKU ${product.sku} — Réapprovisionnement requis`,
          severity: "danger",
          href: "/admin/stocks",
          createdAtISO: product.updatedAtISO,
        });
      } else if (lvl === "low") {
        list.push({
          id: `notif-low-${product.id}`,
          title: `Stock faible (${product.stockQuantity}) : ${product.name}`,
          description: `Seuil d'alerte : ${product.lowStockThreshold} unités`,
          severity: "info",
          href: "/admin/stocks",
          createdAtISO: product.updatedAtISO,
        });
      }
    }
    return list.slice(0, 12);
  }, [snapshot.orders, snapshot.products]);

  const value = useMemo<AdminContextValue>(
    () => ({
      ready,
      session,
      orders: snapshot.orders,
      products: snapshot.products,
      categories: snapshot.categories,
      brands: snapshot.brands,
      promotions: snapshot.promotions,
      customers: snapshot.customers,
      settings: snapshot.settings,
      notifications,
      toastMessage,
      clearToast: () => setToastMessage(null),
      signIn,
      signInDemo,
      signOut,
      createOrder,
      updateOrderStatus,
      updateOrderPayment,
      updateOrderNotes,
      deleteOrder,
      syncStorefrontOrders,
      createProduct,
      updateProduct,
      deleteProduct,
      duplicateProduct,
      adjustStock,
      createCategory,
      updateCategory,
      deleteCategory,
      addSubCategory,
      removeSubCategory,
      createBrand,
      updateBrand,
      deleteBrand,
      createCustomer,
      updateCustomer,
      deleteCustomer,
      createPromotion,
      updatePromotion,
      deletePromotion,
      togglePromotionActive,
      updateSettings,
      resetDemoData,
      exportSnapshotJson,
      importSnapshotJson,
    }),
    [
      ready,
      session,
      snapshot,
      notifications,
      toastMessage,
      signIn,
      signInDemo,
      signOut,
      createOrder,
      updateOrderStatus,
      updateOrderPayment,
      updateOrderNotes,
      deleteOrder,
      syncStorefrontOrders,
      createProduct,
      updateProduct,
      deleteProduct,
      duplicateProduct,
      adjustStock,
      createCategory,
      updateCategory,
      deleteCategory,
      addSubCategory,
      removeSubCategory,
      createBrand,
      updateBrand,
      deleteBrand,
      createCustomer,
      updateCustomer,
      deleteCustomer,
      createPromotion,
      updatePromotion,
      deletePromotion,
      togglePromotionActive,
      updateSettings,
      resetDemoData,
      exportSnapshotJson,
      importSnapshotJson,
    ]
  );

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

export function useAdmin(): AdminContextValue {
  const ctx = useContext(AdminContext);
  if (!ctx) {
    throw new Error("useAdmin doit être utilisé à l'intérieur d'un AdminProvider");
  }
  return ctx;
}

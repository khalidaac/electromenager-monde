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

export type SupabaseSyncStatus = "connecting" | "connected" | "schema_missing" | "offline";

interface AdminContextValue {
  ready: boolean;
  supabaseStatus: SupabaseSyncStatus;
  syncWithSupabase: () => Promise<void>;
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
  addCategoryToBrand: (brandId: string, categorySlugOrName: string) => void;
  removeCategoryFromBrand: (brandId: string, categorySlug: string) => void;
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
  const [supabaseStatus, setSupabaseStatus] = useState<SupabaseSyncStatus>("connecting");
  const [session, setSession] = useState<AdminSession | null>(null);
  const [snapshot, setSnapshot] = useState<AdminDatabaseSnapshot>(() =>
    createInitialAdminSnapshot()
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const persistSnapshotToSupabase = useCallback(async (next: AdminDatabaseSnapshot) => {
    try {
      const res = await fetch("/api/admin/db", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ snapshot: next }),
      });
      if (res.status === 401) {
        setSupabaseStatus("offline");
        return;
      }
      const data = (await res.json()) as {
        connected?: boolean;
        schemaMissing?: boolean;
      };
      if (data?.connected) {
        setSupabaseStatus("connected");
      } else if (data?.schemaMissing) {
        setSupabaseStatus("schema_missing");
      } else {
        setSupabaseStatus("offline");
      }
    } catch {
      setSupabaseStatus("offline");
    }
  }, []);

  const syncWithSupabase = useCallback(async () => {
    setSupabaseStatus("connecting");
    try {
      const res = await fetch("/api/admin/db", {
        cache: "no-store",
        credentials: "include",
      });
      if (res.status === 401) {
        setSupabaseStatus("offline");
        return;
      }
      const data = (await res.json()) as {
        connected?: boolean;
        seeded?: boolean;
        schemaMissing?: boolean;
        snapshot?: AdminDatabaseSnapshot;
      };
      if (data?.connected && data.snapshot) {
        const mergedOrders = adminRepository.syncStorefrontOrders(data.snapshot.orders);
        const hasNewLocalOrders = mergedOrders.length !== data.snapshot.orders.length;
        const mergedSnapshot = hasNewLocalOrders
          ? { ...data.snapshot, orders: mergedOrders, updatedAtISO: new Date().toISOString() }
          : data.snapshot;

        adminRepository.saveSnapshot(mergedSnapshot);
        setSnapshot(mergedSnapshot);
        setSupabaseStatus("connected");

        if (hasNewLocalOrders) {
          void persistSnapshotToSupabase(mergedSnapshot);
        } else if (data.seeded) {
          setToastMessage("Base Supabase initialisée avec les données de la boutique");
        }
      } else if (data?.schemaMissing) {
        setSupabaseStatus("schema_missing");
      } else {
        setSupabaseStatus("offline");
      }
    } catch {
      setSupabaseStatus("offline");
    }
  }, [persistSnapshotToSupabase]);

  useEffect(() => {
    let active = true;
    setSnapshot(adminRepository.loadSnapshot());
    void (async () => {
      const serverSession = await adminAuthService.restoreServerSession();
      if (!active) return;
      setSession(serverSession);
      setReady(true);
      if (serverSession) {
        await syncWithSupabase();
      } else {
        setSupabaseStatus("offline");
      }
    })();
    return () => {
      active = false;
    };
  }, [syncWithSupabase]);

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
        void persistSnapshotToSupabase(next);
        return next;
      });
      if (toast) setToastMessage(toast);
    },
    [persistSnapshotToSupabase]
  );

  // --- Auth ---
  const signIn = useCallback(
    async (email: string, password: string) => {
      const res = await adminAuthService.signIn(email, password);
      if (res.ok) {
        setSession(res.session);
        setToastMessage("Connexion administrateur réussie");
        void syncWithSupabase();
      }
      return res;
    },
    [syncWithSupabase]
  );

  const signInDemo = useCallback(async () => {
    const nextSession = await adminAuthService.signInDemo();
    setSession(nextSession);
    setToastMessage("Session de démonstration activée");
    void syncWithSupabase();
  }, [syncWithSupabase]);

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
      const now = new Date().toISOString();
      commit(
        (prev) => {
          const targetOrder = prev.orders.find((o) => o.id === orderId);
          const wasCancelled = targetOrder?.status === "annulee";
          const shouldRestoreStock = status === "annulee" && !wasCancelled;

          const nextProducts = shouldRestoreStock && targetOrder
            ? prev.products.map((p) => {
                const orderedItem = targetOrder.items.find(
                  (it) => it.product?.id === p.id
                );
                if (!orderedItem) return p;
                const restored = p.stockQuantity + Math.max(1, orderedItem.quantity);
                return {
                  ...p,
                  stockQuantity: restored,
                  inStock: restored > 0,
                  updatedAtISO: now,
                };
              })
            : prev.products;

          return {
            ...prev,
            products: nextProducts,
            orders: prev.orders.map((o) => {
              if (o.id !== orderId) return o;
              const autoPaid =
                status === "livree" &&
                o.formula === 1 &&
                (!o.cashPaymentMethod || o.cashPaymentMethod === "cod")
                  ? {
                      paidDA: o.totalDA,
                      remainingDA: 0,
                      paymentStatus: "paye" as AdminPaymentStatus,
                    }
                  : {};
              const historyEntry = {
                id: `sh-${Date.now()}`,
                orderId: o.id,
                previousStatus: o.status,
                newStatus: status,
                changedBy: session?.email ?? "admin",
                changedAtISO: now,
              };
              return {
                ...o,
                status,
                ...autoPaid,
                statusHistory: [...(o.statusHistory ?? []), historyEntry],
                updatedAtISO: now,
              };
            }),
          };
        },
        "Statut de la commande mis à jour"
      );

      void fetch(`/api/admin/orders/${encodeURIComponent(orderId)}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status }),
      }).catch(() => undefined);
    },
    [commit, session?.email]
  );

  const updateOrderPayment = useCallback(
    (
      orderId: string,
      paidDA: number,
      paymentStatus: AdminPaymentStatus,
      installmentPaidMonths?: number
    ) => {
      const targetOrder = snapshot.orders.find((o) => o.id === orderId);
      const prevPaid = targetOrder?.paidDA ?? 0;
      const clampedPaid = targetOrder
        ? Math.max(0, Math.min(targetOrder.totalDA, Math.round(paidDA)))
        : Math.max(0, Math.round(paidDA));
      const deltaDA = clampedPaid - prevPaid;

      commit(
        (prev) => ({
          ...prev,
          orders: prev.orders.map((o) => {
            if (o.id !== orderId) return o;
            const safePaid = Math.max(0, Math.min(o.totalDA, Math.round(paidDA)));
            return {
              ...o,
              paidDA: safePaid,
              remainingDA: Math.max(0, o.totalDA - safePaid),
              paymentStatus,
              ...(installmentPaidMonths !== undefined ? { installmentPaidMonths } : {}),
              updatedAtISO: new Date().toISOString(),
            };
          }),
        }),
        "Suivi de paiement enregistré"
      );

      if (deltaDA > 0 && targetOrder) {
        const method =
          targetOrder.formula === 1
            ? targetOrder.cashPaymentMethod ?? "cod"
            : targetOrder.formula === 2
              ? targetOrder.advancePaymentMethod ?? "baridimob"
              : targetOrder.preferredInstallmentChannel ?? "baridimob";
        void fetch(`/api/admin/orders/${encodeURIComponent(orderId)}/payment`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            amount: deltaDA,
            currency: "DZD",
            paymentMethod: method,
            status: "valide",
            notes: "Paiement enregistré depuis le back-office",
          }),
        }).catch(() => undefined);
      }
    },
    [commit, snapshot.orders]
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
    void syncWithSupabase();
    setToastMessage(
      added > 0
        ? `${added} nouvelle(s) commande(s) boutique synchronisée(s)`
        : "Synchronisation boutique & Supabase actualisée"
    );
    return added;
  }, [commit, syncWithSupabase]);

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
      const currentProd = snapshot.products.find((p) => p.id === productId);
      const delta = currentProd ? clamped - currentProd.stockQuantity : 0;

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

      if (delta !== 0) {
        void fetch("/api/admin/stocks/adjust", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            productId,
            delta,
            reason: delta > 0 ? "restock" : "manual_adjustment",
            note: "Ajustement depuis le module Stocks",
          }),
        }).catch(() => undefined);
      }
    },
    [commit, snapshot.products]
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
        (prev) => {
          const targetBrand = prev.brands.find((b) => b.id === brandId);
          return {
            ...prev,
            brands: prev.brands.map((b) =>
              b.id === brandId
                ? { ...b, ...patch, updatedAtISO: new Date().toISOString() }
                : b
            ),
            products:
              patch.warrantyMonths !== undefined && targetBrand
                ? prev.products.map((p) =>
                    p.brandSlug === targetBrand.slug
                      ? { ...p, warrantyMonths: patch.warrantyMonths! }
                      : p
                  )
                : prev.products,
          };
        },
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

  const addCategoryToBrand = useCallback(
    (brandId: string, categorySlugOrName: string) => {
      const cleaned = categorySlugOrName.trim();
      if (!cleaned) return;
      const now = new Date().toISOString();
      commit((prev) => {
        const existingCat = prev.categories.find(
          (c) =>
            c.slug === cleaned ||
            c.name.toLowerCase() === cleaned.toLowerCase()
        );
        let targetSlug = existingCat?.slug;
        let nextCategories = prev.categories;

        if (!existingCat) {
          targetSlug = slugifyFR(cleaned);
          if (!targetSlug) return prev;
          const duplicateSlugCat = prev.categories.find((c) => c.slug === targetSlug);
          if (!duplicateSlugCat) {
            nextCategories = [
              ...prev.categories,
              {
                id: targetSlug,
                slug: targetSlug,
                name: cleaned,
                description: `Appareils et équipements ${cleaned}`,
                image: "https://ik.imagekit.io/vcnui50e1l/images/cat-fridge.png",
                productCount: 0,
                featured: false,
                active: true,
                subCategories: [],
                updatedAtISO: now,
              },
            ];
          }
        }

        if (!targetSlug) return prev;
        return {
          ...prev,
          categories: nextCategories,
          brands: prev.brands.map((b) => {
            if (b.id !== brandId) return b;
            const current = b.categorySlugs ?? [];
            if (current.includes(targetSlug!)) return b;
            return {
              ...b,
              categorySlugs: [...current, targetSlug!],
              updatedAtISO: now,
            };
          }),
        };
      }, "Catégorie ajoutée à la marque");
    },
    [commit]
  );

  const removeCategoryFromBrand = useCallback(
    (brandId: string, categorySlug: string) => {
      commit(
        (prev) => ({
          ...prev,
          brands: prev.brands.map((b) =>
            b.id === brandId
              ? {
                  ...b,
                  categorySlugs: (b.categorySlugs ?? []).filter((s) => s !== categorySlug),
                  updatedAtISO: new Date().toISOString(),
                }
              : b
          ),
        }),
        "Catégorie retirée de la marque"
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
    void persistSnapshotToSupabase(fresh);
    setToastMessage("Données administratives réinitialisées");
  }, [persistSnapshotToSupabase]);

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
      supabaseStatus,
      syncWithSupabase,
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
      addCategoryToBrand,
      removeCategoryFromBrand,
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
      supabaseStatus,
      syncWithSupabase,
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
      addCategoryToBrand,
      removeCategoryFromBrand,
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

import {
  CAPTURED_ORDERS_STORAGE_KEY,
  loadConfirmedOrder,
  type ConfirmedOrderRecord,
} from "@/data/orderConfirmation";
import { createInitialAdminSnapshot } from "./seed";
import type { AdminDatabaseSnapshot, AdminOrder } from "./types";

const ADMIN_DB_STORAGE_KEY = "em_monde_admin_db_v1";

/**
 * Interface de persistance abstraite pour faciliter le branchement ultérieur à Supabase.
 * Tables cibles recommandées :
 * - admin_orders
 * - admin_products
 * - admin_categories
 * - admin_brands
 * - admin_promotions
 * - admin_customers
 * - store_settings
 */
export interface AdminDataRepository {
  loadSnapshot(): AdminDatabaseSnapshot;
  saveSnapshot(snapshot: AdminDatabaseSnapshot): void;
  resetToSeed(): AdminDatabaseSnapshot;
  syncStorefrontOrders(currentOrders: AdminOrder[]): AdminOrder[];
}

export function convertConfirmedOrderToAdminOrder(
  record: ConfirmedOrderRecord
): AdminOrder {
  const isCashPrepaid =
    record.formula === 1 &&
    record.cashPaymentMethod !== undefined &&
    record.cashPaymentMethod !== "cod";

  const paidDA =
    record.formula === 1
      ? isCashPrepaid
        ? record.totalDA
        : 0
      : record.formula === 2
        ? record.advanceDA ?? 0
        : 0;

  const remainingDA = Math.max(0, record.totalDA - paidDA);

  const paymentStatus =
    paidDA >= record.totalDA && record.totalDA > 0
      ? "paye"
      : paidDA > 0
        ? "partiel"
        : "en_attente";

  return {
    id: `sf-${record.reference}`,
    reference: record.reference,
    createdAtISO: record.createdAtISO || new Date().toISOString(),
    updatedAtISO: record.createdAtISO || new Date().toISOString(),
    status: "en_attente",
    paymentStatus,
    formula: record.formula,
    customer: {
      fullName: record.fullName,
      phone: record.phone,
      wilaya: record.wilaya,
      commune: record.commune,
      address: record.address,
      instructions: record.instructions,
    },
    items: record.items,
    totalDA: record.totalDA,
    paidDA,
    remainingDA,
    currency: record.currency,
    totalEUR: record.totalEUR,
    cashPaymentMethod: record.cashPaymentMethod,
    advancePaymentMethod: record.advancePaymentMethod,
    balanceMethod: record.balanceMethod,
    receiptFileName: record.receiptFileName,
    baridimobPayer: record.baridimobPayer,
    edahabiaPayer: record.edahabiaPayer,
    internationalPayer: record.internationalPayer,
    baridimobRef: record.baridimobRef ?? record.baridimobPayer?.transactionRef,
    dueDateLabel: record.dueDateLabel,
    installmentMonths: record.formula === 3 ? 3 : undefined,
    installmentPaidMonths: record.formula === 3 ? 0 : undefined,
    notes: "Commande enregistrée depuis la boutique publique.",
    isDemo: false,
    source: "storefront",
  };
}

class LocalStorageAdminRepository implements AdminDataRepository {
  loadSnapshot(): AdminDatabaseSnapshot {
    const fallback = createInitialAdminSnapshot();
    if (typeof window === "undefined") return fallback;

    let snapshot = fallback;
    try {
      const raw = localStorage.getItem(ADMIN_DB_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as AdminDatabaseSnapshot;
        if (parsed && Array.isArray(parsed.products) && Array.isArray(parsed.orders)) {
          snapshot = parsed;
        }
      } else {
        localStorage.setItem(ADMIN_DB_STORAGE_KEY, JSON.stringify(fallback));
      }
    } catch {
      return fallback;
    }

    const syncedOrders = this.syncStorefrontOrders(snapshot.orders);
    if (syncedOrders !== snapshot.orders) {
      snapshot = { ...snapshot, orders: syncedOrders, updatedAtISO: new Date().toISOString() };
      this.saveSnapshot(snapshot);
    }

    return snapshot;
  }

  saveSnapshot(snapshot: AdminDatabaseSnapshot): void {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(
        ADMIN_DB_STORAGE_KEY,
        JSON.stringify({
          ...snapshot,
          updatedAtISO: new Date().toISOString(),
        })
      );
    } catch {
      // Ignore quota / restricted storage errors
    }
  }

  resetToSeed(): AdminDatabaseSnapshot {
    const fresh = createInitialAdminSnapshot();
    const synced = this.syncStorefrontOrders(fresh.orders);
    const snapshot = { ...fresh, orders: synced };
    this.saveSnapshot(snapshot);
    return snapshot;
  }

  syncStorefrontOrders(currentOrders: AdminOrder[]): AdminOrder[] {
    if (typeof window === "undefined") return currentOrders;
    const existingRefs = new Set(currentOrders.map((o) => o.reference));
    const additions: AdminOrder[] = [];

    try {
      const capturedRaw = localStorage.getItem(CAPTURED_ORDERS_STORAGE_KEY);
      if (capturedRaw) {
        const list = JSON.parse(capturedRaw) as ConfirmedOrderRecord[];
        for (const rec of list) {
          if (rec?.reference && !existingRefs.has(rec.reference)) {
            existingRefs.add(rec.reference);
            additions.push(convertConfirmedOrderToAdminOrder(rec));
          }
        }
      }
    } catch {
      // Ignore parse errors
    }

    // Récupère aussi l'éventuelle dernière commande temporaire encore dans sessionStorage
    const sessionOrder = loadConfirmedOrder();
    if (sessionOrder?.reference && !existingRefs.has(sessionOrder.reference)) {
      existingRefs.add(sessionOrder.reference);
      additions.push(convertConfirmedOrderToAdminOrder(sessionOrder));
    }

    if (additions.length === 0) return currentOrders;
    return [...additions, ...currentOrders];
  }
}

export const adminRepository: AdminDataRepository = new LocalStorageAdminRepository();

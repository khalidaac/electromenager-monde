import {
  CAPTURED_ORDERS_STORAGE_KEY,
  loadConfirmedOrder,
  type ConfirmedOrderRecord,
} from "@/data/orderConfirmation";
import { resolveProductWarranty } from "@/data/warranty";
import { toImageKitUrl } from "@/lib/imagekit";
import { createEmptyAdminSnapshot, createInitialAdminSnapshot } from "./seed";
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

  // Ne jamais considérer une commande comme payée uniquement parce qu'un client a sélectionné un moyen de paiement.
  // Le paiement reste "en_attente" (paidDA = 0) jusqu'à validation ou encaissement effectif côté admin/serveur.
  const declaredAdvanceDA =
    record.formula === 2
      ? Math.max(0, record.advanceDA ?? 0)
      : isCashPrepaid
        ? Math.max(0, record.totalDA)
        : 0;

  const paidDA = 0;
  const remainingDA = Math.max(0, record.totalDA - paidDA);
  const paymentStatus: AdminOrder["paymentStatus"] = "en_attente";
  const nowISO = record.createdAtISO || new Date().toISOString();
  const orderId = `sf-${record.reference}`;

  return {
    id: orderId,
    reference: record.reference,
    createdAtISO: nowISO,
    updatedAtISO: nowISO,
    status: "en_attente",
    paymentStatus,
    formula: record.formula,
    customer: {
      fullName: record.fullName,
      phone: record.phone,
      email: record.email,
      wilaya: record.wilaya,
      commune: record.commune,
      address: record.address,
      instructions: record.instructions,
    },
    items: record.items,
    subtotalDA: record.totalDA,
    shippingFeeDA: 0,
    totalDA: record.totalDA,
    paidDA,
    remainingDA,
    declaredAdvanceDA,
    currency: record.currency,
    totalEUR: record.totalEUR,
    advanceEUR: record.advanceEUR,
    restEUR: record.restEUR,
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
    preferredInstallmentChannel: record.preferredInstallmentChannel,
    statusHistory: [
      {
        id: `sh-${record.reference}-init`,
        orderId,
        newStatus: "en_attente",
        note: "Commande enregistrée depuis la boutique publique.",
        changedBy: "client",
        changedAtISO: nowISO,
      },
    ],
    notes: "Commande enregistrée depuis la boutique publique.",
    isDemo: false,
    source: "storefront",
  };
}

class LocalStorageAdminRepository implements AdminDataRepository {
  loadSnapshot(): AdminDatabaseSnapshot {
    const fallback = createEmptyAdminSnapshot();
    if (typeof window === "undefined") return fallback;

    let snapshot = fallback;
    try {
      const raw = localStorage.getItem(ADMIN_DB_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as AdminDatabaseSnapshot;
        if (parsed && Array.isArray(parsed.products) && Array.isArray(parsed.orders)) {
          snapshot = {
            ...parsed,
            products: parsed.products.map((p) => {
              const w = resolveProductWarranty(p);
              return {
                ...p,
                brandOrigin: w.origin,
                warrantyType: w.warrantyType,
                warrantyDuration: w.duration,
                warrantyUnit: w.unit,
                warrantyMonths: w.warrantyMonthsCompat,
                image: toImageKitUrl(p.image),
                gallery: Array.isArray(p.gallery)
                  ? p.gallery.map(toImageKitUrl)
                  : [toImageKitUrl(p.image)],
              };
            }),
            categories: Array.isArray(parsed.categories)
              ? parsed.categories.map((c) => ({
                  ...c,
                  image: toImageKitUrl(c.image),
                }))
              : fallback.categories,
            promotions: Array.isArray(parsed.promotions)
              ? parsed.promotions.map((pr) => ({
                  ...pr,
                  image: toImageKitUrl(pr.image),
                }))
              : fallback.promotions,
            orders: parsed.orders.map((o) => ({
              ...o,
              items: o.items.map((it) => {
                const w = resolveProductWarranty(it.product);
                return {
                  ...it,
                  product: {
                    ...it.product,
                    brandOrigin: w.origin,
                    warrantyType: w.warrantyType,
                    warrantyDuration: w.duration,
                    warrantyUnit: w.unit,
                    warrantyMonths: w.warrantyMonthsCompat,
                    image: toImageKitUrl(it.product.image),
                  },
                };
              }),
              customer: {
                ...o.customer,
                fullName: o.customer.fullName.replace(/\s*\(Démo\)/gi, ""),
              },
            })),
            customers: Array.isArray(parsed.customers)
              ? parsed.customers.map((c) => ({
                  ...c,
                  fullName: c.fullName.replace(/\s*\(Démo\)/gi, ""),
                }))
              : fallback.customers,
            brands: Array.isArray(parsed.brands)
              ? parsed.brands.map((b) => {
                  const w = resolveProductWarranty({
                    brandSlug: b.slug,
                    brand: b.displayName,
                    brandOrigin: b.brandOrigin,
                    warrantyType: b.warrantyType,
                    warrantyDuration: b.warrantyDuration,
                    warrantyUnit: b.warrantyUnit,
                    warrantyMonths: b.warrantyMonths,
                  });
                  return {
                    ...b,
                    logoUrl: b.logoUrl ? toImageKitUrl(b.logoUrl) : undefined,
                    description:
                      typeof b.description === "string"
                        ? b.description.replace(
                            /\s*avec garantie constructeur 24 mois\.?/i,
                            " et garantis."
                          )
                        : b.description,
                    brandOrigin: w.origin,
                    warrantyType: w.warrantyType,
                    warrantyDuration: w.duration,
                    warrantyUnit: w.unit,
                    warrantyMonths: w.warrantyMonthsCompat,
                    categorySlugs:
                      Array.isArray(b.categorySlugs)
                        ? b.categorySlugs
                        : Array.from(
                            new Set(
                              parsed.products
                                .filter((p) => p.brandSlug === b.slug)
                                .map((p) => p.categorySlug)
                            )
                          ),
                  };
                })
              : fallback.brands,
            settings: {
              ...fallback.settings,
              ...(parsed.settings ?? {}),
              googleMapsUrl:
                parsed.settings?.googleMapsUrl?.trim() ||
                fallback.settings.googleMapsUrl,
            },
          };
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

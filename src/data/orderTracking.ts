import {
  CAPTURED_ORDERS_STORAGE_KEY,
  loadConfirmedOrder,
  type ConfirmedOrderRecord,
} from "@/data/orderConfirmation";
import { convertDAToEUR, getPaymentMethodLabel } from "@/data/currency";
import type {
  AdminOrder,
  AdminOrderStatus,
  AdminPaymentStatus,
  OrderStatusHistoryEntry,
} from "@/lib/admin/types";
import type { CartItem, PurchaseFormula } from "@/types/ecommerce";

const ADMIN_DB_STORAGE_KEY = "em_monde_admin_db_v1";

export interface TrackedOrderView {
  reference: string;
  createdAtISO: string;
  updatedAtISO: string;
  status: AdminOrderStatus;
  paymentStatus?: AdminPaymentStatus;
  formula: PurchaseFormula;
  customerName: string;
  phone: string;
  wilaya: string;
  commune: string;
  address: string;
  items: CartItem[];
  totalDA: number;
  paidDA: number;
  remainingDA: number;
  currency?: "DZD" | "EUR";
  totalEUR?: number;
  paymentMethodLabel: string;
  dueDateLabel?: string;
  statusHistory?: OrderStatusHistoryEntry[];
}

export function normalizePhone(phone: string): string {
  return phone.replace(/[^0-9+]/g, "").replace(/^(\+213|00213)/, "0");
}

function fromAdminOrder(o: AdminOrder): TrackedOrderView {
  const paymentMethodLabel =
    o.formula === 1
      ? getPaymentMethodLabel(o.cashPaymentMethod ?? "cod")
      : o.formula === 2
        ? `Avance (${getPaymentMethodLabel(o.advancePaymentMethod ?? "baridimob")}) + Solde (${getPaymentMethodLabel(o.balanceMethod ?? "cod_cash")})`
        : "Facilité 3 mois (0% intérêt)";

  return {
    reference: o.reference,
    createdAtISO: o.createdAtISO,
    updatedAtISO: o.updatedAtISO,
    status: o.status,
    paymentStatus: o.paymentStatus,
    formula: o.formula,
    customerName: o.customer.fullName.replace(/\s*\(Démo\)/gi, ""),
    phone: o.customer.phone,
    wilaya: o.customer.wilaya,
    commune: o.customer.commune,
    address: o.customer.address,
    items: o.items,
    totalDA: o.totalDA,
    paidDA: o.paidDA,
    remainingDA: o.remainingDA,
    currency: o.currency,
    totalEUR:
      o.totalEUR ?? (o.currency === "EUR" ? convertDAToEUR(o.totalDA) : undefined),
    paymentMethodLabel,
    dueDateLabel: o.dueDateLabel,
    statusHistory: o.statusHistory,
  };
}

function fromConfirmedOrder(rec: ConfirmedOrderRecord): TrackedOrderView {
  // Commande fraîchement passée : paiement en attente de vérification admin/livraison
  const paidDA = 0;
  const remainingDA = Math.max(0, rec.totalDA - paidDA);

  const paymentMethodLabel =
    rec.formula === 1
      ? getPaymentMethodLabel(rec.cashPaymentMethod ?? "cod")
      : rec.formula === 2
        ? `Avance (${getPaymentMethodLabel(rec.advancePaymentMethod ?? "baridimob")}) + Solde (${getPaymentMethodLabel(rec.balanceMethod ?? "cod_cash")})`
        : "Facilité 3 mois (0% intérêt)";

  return {
    reference: rec.reference,
    createdAtISO: rec.createdAtISO,
    updatedAtISO: rec.createdAtISO,
    status: "en_attente",
    paymentStatus: "en_attente",
    formula: rec.formula,
    customerName: rec.fullName,
    phone: rec.phone,
    wilaya: rec.wilaya,
    commune: rec.commune,
    address: rec.address,
    items: rec.items,
    totalDA: rec.totalDA,
    paidDA,
    remainingDA,
    currency: rec.currency,
    totalEUR: rec.totalEUR,
    paymentMethodLabel,
    dueDateLabel: rec.dueDateLabel,
  };
}

/**
 * Fusionne les commandes confirmées côté boutique avec les statuts en temps réel
 * gérés dans le back-office /admin (em_monde_admin_db_v1).
 */
export function loadAllTrackableOrders(): TrackedOrderView[] {
  if (typeof window === "undefined") return [];

  const byRef = new Map<string, TrackedOrderView>();

  // 1. Source prioritaire : base /admin (statuts mis à jour par l'administrateur)
  try {
    const adminRaw = localStorage.getItem(ADMIN_DB_STORAGE_KEY);
    if (adminRaw) {
      const parsed = JSON.parse(adminRaw) as { orders?: AdminOrder[] };
      if (Array.isArray(parsed?.orders)) {
        for (const ord of parsed.orders) {
          if (ord?.reference) {
            byRef.set(ord.reference.toUpperCase(), fromAdminOrder(ord));
          }
        }
      }
    }
  } catch {
    // Ignore parse errors
  }

  // 2. Commandes capturées côté boutique pas encore synchronisées dans /admin
  try {
    const capturedRaw = localStorage.getItem(CAPTURED_ORDERS_STORAGE_KEY);
    if (capturedRaw) {
      const list = JSON.parse(capturedRaw) as ConfirmedOrderRecord[];
      for (const rec of list) {
        if (rec?.reference && !byRef.has(rec.reference.toUpperCase())) {
          byRef.set(rec.reference.toUpperCase(), fromConfirmedOrder(rec));
        }
      }
    }
  } catch {
    // Ignore parse errors
  }

  // 3. Dernière commande en sessionStorage
  const lastSession = loadConfirmedOrder();
  if (lastSession?.reference && !byRef.has(lastSession.reference.toUpperCase())) {
    byRef.set(lastSession.reference.toUpperCase(), fromConfirmedOrder(lastSession));
  }

  return Array.from(byRef.values()).sort((a, b) =>
    b.createdAtISO.localeCompare(a.createdAtISO)
  );
}

/**
 * Retourne les commandes passées par le client sur cet appareil.
 */
export function loadCustomerDeviceOrders(): TrackedOrderView[] {
  if (typeof window === "undefined") return [];
  const all = loadAllTrackableOrders();
  const deviceRefs = new Set<string>();

  try {
    const capturedRaw = localStorage.getItem(CAPTURED_ORDERS_STORAGE_KEY);
    if (capturedRaw) {
      const list = JSON.parse(capturedRaw) as ConfirmedOrderRecord[];
      for (const rec of list) {
        if (rec?.reference) deviceRefs.add(rec.reference.toUpperCase());
      }
    }
  } catch {
    // Ignore
  }

  const lastSession = loadConfirmedOrder();
  if (lastSession?.reference) {
    deviceRefs.add(lastSession.reference.toUpperCase());
  }

  return all.filter((o) => deviceRefs.has(o.reference.toUpperCase()));
}

/**
 * Recherche vérifiée exigeant la correspondance exacte entre la référence
 * et le numéro de téléphone du client (protection contre la divulgation de commandes tierces).
 */
export function findTrackedOrderVerified(
  reference: string,
  phone: string
):
  | { status: "ok"; order: TrackedOrderView }
  | { status: "forbidden" }
  | { status: "not_found" } {
  const refUpper = reference.trim().toUpperCase();
  const cleanPhone = normalizePhone(phone);
  if (!refUpper || cleanPhone.length < 8) {
    return { status: "forbidden" };
  }

  const all = loadAllTrackableOrders();
  const matched = all.find((o) => o.reference.toUpperCase() === refUpper);
  if (!matched) {
    return { status: "not_found" };
  }

  if (normalizePhone(matched.phone) !== cleanPhone) {
    return { status: "forbidden" };
  }

  return { status: "ok", order: matched };
}

export function findTrackedOrders(query: string): TrackedOrderView[] {
  const q = query.trim();
  if (!q) return [];
  const qUpper = q.toUpperCase();
  const qPhone = normalizePhone(q);

  // Restreint aux commandes enregistrées sur cet appareil si un seul critère est saisi
  const deviceList = loadCustomerDeviceOrders();
  return deviceList.filter((ord) => {
    if (ord.reference.toUpperCase() === qUpper) return true;
    if (qPhone.length >= 8 && normalizePhone(ord.phone) === qPhone) return true;
    return false;
  });
}

export function getTrackedOrderByReference(reference: string): TrackedOrderView | null {
  const all = loadCustomerDeviceOrders();
  return (
    all.find((o) => o.reference.toUpperCase() === reference.trim().toUpperCase()) ??
    null
  );
}

export function buildConfirmedFallbackView(
  order: ConfirmedOrderRecord
): TrackedOrderView {
  return getTrackedOrderByReference(order.reference) ?? fromConfirmedOrder(order);
}

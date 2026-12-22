import type { CartItem, PurchaseFormula } from "@/types/ecommerce";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser";

export interface EdahabiaPayerInfo {
  cardNumber: string;
  holderName: string;
  phone: string;
  transactionRef: string;
}

export interface VisaPayerInfo {
  cardNumber: string;
  holderName: string;
  expiry: string;
  cvv: string;
  email: string;
}

export interface PaypalPayerInfo {
  paypalEmail: string;
  holderName: string;
  transactionRef: string;
}

export interface ConfirmedOrderRecord {
  formula: PurchaseFormula;
  reference: string;
  createdAtISO: string;
  fullName: string;
  phone: string;
  email?: string;
  saveToAccount?: boolean;
  wilaya: string;
  commune: string;
  address: string;
  instructions: string;
  items: CartItem[];
  totalDA: number;
  currency?: "DZD" | "EUR";
  totalEUR?: number;
  advanceEUR?: number;
  restEUR?: number;
  // Spécifique Formule 1 (Cash)
  cashPaymentMethod?: "baridimob" | "edahabia" | "visa" | "paypal" | "cod";
  // Spécifique Formule 2 (Avance)
  advancePaymentMethod?: "baridimob" | "edahabia" | "visa" | "paypal";
  advanceDA?: number;
  restDA?: number;
  balanceMethod?: "cod_cash" | "cod_baridimob" | "cod_edahabia" | "cod_visa" | "cod_paypal";
  baridimobRef?: string;
  // Détails émetteur selon le mode choisi
  receiptFileName?: string | null;
  baridimobPayer?: {
    senderRip: string;
    senderAccountName: string;
    senderPhone: string;
    transactionRef: string;
  };
  edahabiaPayer?: {
    cardLast4: string;
    holderName: string;
    phone: string;
    transactionRef: string;
  };
  internationalPayer?: {
    method: "visa" | "paypal";
    holderName: string;
    email: string;
    cardLast4?: string;
    transactionRef?: string;
  };
  // Spécifique Formule 3 (Facilité 3 mois)
  dueDateLabel?: string;
  preferredInstallmentChannel?: "local" | "international_eur";
}

const LAST_ORDER_STORAGE_KEY = "em_monde_last_order_v1";
export const CAPTURED_ORDERS_STORAGE_KEY = "em_monde_admin_captured_orders_v1";

export interface SubmitOrderResult {
  ok: boolean;
  order?: ConfirmedOrderRecord;
  orderId?: string;
  duplicate?: boolean;
  error?: string;
  status: number;
}

/**
 * Enregistre la commande côté serveur dans Supabase (POST /api/orders) et attend
 * la confirmation réelle avant d'écrire la référence dans sessionStorage.
 * Ne renvoie jamais ok: true si la persistance base de données a échoué.
 */
export async function submitConfirmedOrder(
  order: ConfirmedOrderRecord
): Promise<SubmitOrderResult> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (typeof window !== "undefined") {
    try {
      const supabase = getSupabaseBrowserClient();
      const { data } = (await supabase?.auth.getSession()) ?? { data: { session: null } };
      if (data.session?.access_token) {
        headers.Authorization = `Bearer ${data.session.access_token}`;
      }
    } catch {
      // Commande invité si aucune session disponible
    }
  }

  try {
    const res = await fetch("/api/orders", {
      method: "POST",
      headers,
      body: JSON.stringify(order),
    });

    const data = (await res.json().catch(() => null)) as {
      ok?: boolean;
      orderId?: string;
      reference?: string;
      totalDA?: number;
      duplicate?: boolean;
      error?: string;
    } | null;

    if (!res.ok || !data?.ok) {
      return {
        ok: false,
        status: res.status,
        error:
          data?.error ||
          "Impossible d'enregistrer votre commande pour le moment. Veuillez réessayer.",
      };
    }

    const verifiedOrder: ConfirmedOrderRecord = {
      ...order,
      reference: data.reference || order.reference,
      totalDA: typeof data.totalDA === "number" ? data.totalDA : order.totalDA,
    };

    try {
      sessionStorage.setItem(LAST_ORDER_STORAGE_KEY, JSON.stringify(verifiedOrder));
    } catch {
      // Ignore storage quota or private mode restrictions
    }

    return {
      ok: true,
      status: res.status,
      orderId: data.orderId,
      duplicate: Boolean(data.duplicate),
      order: verifiedOrder,
    };
  } catch {
    return {
      ok: false,
      status: 0,
      error:
        "Erreur de connexion au serveur. Vérifiez votre connexion internet et réessayez.",
    };
  }
}

export function saveConfirmedOrder(order: ConfirmedOrderRecord): void {
  try {
    sessionStorage.setItem(LAST_ORDER_STORAGE_KEY, JSON.stringify(order));
  } catch {
    // Ignore storage quota or private mode restrictions
  }
}

export function loadConfirmedOrder(): ConfirmedOrderRecord | null {
  try {
    const raw = sessionStorage.getItem(LAST_ORDER_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as ConfirmedOrderRecord;
  } catch {
    return null;
  }
}

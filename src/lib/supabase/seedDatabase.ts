import { upsertSnapshotToSupabase } from "./adminDb";
import { createInitialAdminSnapshot } from "@/lib/admin/seed";

/**
 * Exécute un seed idempotent des données initiales vers Supabase.
 * Peut être appelé côté serveur ou via script d'administration sans écraser
 * les commandes ou paiements commerciaux déjà existants.
 */
export async function runIdempotentSeed(): Promise<{
  ok: boolean;
  schemaMissing?: boolean;
  counts?: {
    categories: number;
    brands: number;
    products: number;
    promotions: number;
    customers: number;
    orders: number;
  };
  error?: string;
}> {
  const snapshot = createInitialAdminSnapshot();
  const res = await upsertSnapshotToSupabase(snapshot, false);

  if (!res.ok) {
    return {
      ok: false,
      schemaMissing: res.schemaMissing,
      error: res.error,
    };
  }

  return {
    ok: true,
    counts: {
      categories: snapshot.categories.length,
      brands: snapshot.brands.length,
      products: snapshot.products.length,
      promotions: snapshot.promotions.length,
      customers: snapshot.customers.length,
      orders: snapshot.orders.length,
    },
  };
}

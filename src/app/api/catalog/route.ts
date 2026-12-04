import { NextResponse } from "next/server";
import { fetchSnapshotFromSupabase } from "@/lib/supabase/adminDb";

export const dynamic = "force-dynamic";

/**
 * Endpoint public en lecture seule exposant uniquement le catalogue actif
 * (produits, catégories, marques, promotions et paramètres généraux du magasin).
 * Ne expose JAMAIS de commandes, clients, paiements ni clés secrètes.
 */
export async function GET() {
  const result = await fetchSnapshotFromSupabase();
  if (result.status !== "ok") {
    return NextResponse.json({
      connected: false,
      schemaMissing: result.status === "schema_missing",
    });
  }

  const { snapshot } = result;
  return NextResponse.json({
    connected: true,
    products: snapshot.products.filter((p) => p.active !== false && !p.deletedAt),
    categories: snapshot.categories.filter((c) => c.active && !c.deletedAt),
    brands: snapshot.brands.filter((b) => b.active && !b.deletedAt),
    promotions: snapshot.promotions.filter((pr) => pr.active && !pr.deletedAt),
    settings: snapshot.settings,
  });
}

import type {
  AdminBrand,
  AdminCategory,
  AdminCustomer,
  AdminProduct,
  AdminPromotion,
  AdminSettings,
  StockMovementRecord,
} from "@/lib/admin/types";
import { DEFAULT_ADMIN_SETTINGS } from "@/lib/admin/seed";
import {
  brandToRow,
  categoryToRow,
  customerToRow,
  productToRow,
  promotionToRow,
  rowToBrand,
  rowToCategory,
  rowToCustomer,
  rowToProduct,
  rowToPromotion,
  rowToSettings,
  rowToStockMovement,
  settingsToRow,
} from "./mappers";
import { isSchemaMissingError } from "./adminDb";
import { getSupabaseAdminClient } from "./server";

export interface CrudResult<T = unknown> {
  ok: boolean;
  data?: T;
  schemaMissing?: boolean;
  error?: string;
}

function unconfiguredResult<T>(): CrudResult<T> {
  return { ok: false, error: "Supabase non configuré." };
}

function handleError<T>(err: { code?: string; message?: string }): CrudResult<T> {
  return {
    ok: false,
    schemaMissing: isSchemaMissingError(err),
    error: err.message ?? "Erreur Supabase.",
  };
}

async function safeDeleteRow(
  table: string,
  id: string
): Promise<CrudResult<{ id: string; softDeleted: boolean }>> {
  const supabase = getSupabaseAdminClient();
  if (!supabase) return unconfiguredResult();

  const { error: delErr } = await supabase.from(table).delete().eq("id", id);
  if (!delErr) {
    return { ok: true, data: { id, softDeleted: false } };
  }

  if (isSchemaMissingError(delErr)) {
    return handleError(delErr);
  }

  // Fallback to soft-delete when foreign keys prevent physical deletion
  const { error: softErr } = await supabase
    .from(table)
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", id);

  if (softErr) return handleError(softErr);
  return { ok: true, data: { id, softDeleted: true } };
}

/* ============================================================================
 * PRODUCTS
 * ========================================================================== */

export async function listProductsFromSupabase(): Promise<CrudResult<AdminProduct[]>> {
  const supabase = getSupabaseAdminClient();
  if (!supabase) return unconfiguredResult();

  const { data, error } = await supabase
    .from("admin_products")
    .select("*")
    .is("deleted_at", null)
    .order("updated_at", { ascending: false });

  if (error) return handleError(error);
  return {
    ok: true,
    data: (data ?? []).map((r) => rowToProduct(r as Record<string, unknown>)),
  };
}

export async function upsertProductInSupabase(
  product: AdminProduct
): Promise<CrudResult<AdminProduct>> {
  const supabase = getSupabaseAdminClient();
  if (!supabase) return unconfiguredResult();

  // Resolve brand_id & category_id foreign keys by slug
  const [brandRes, catRes] = await Promise.all([
    supabase
      .from("admin_brands")
      .select("id,slug")
      .eq("slug", product.brandSlug)
      .maybeSingle(),
    supabase
      .from("admin_categories")
      .select("id,slug")
      .eq("slug", product.categorySlug)
      .maybeSingle(),
  ]);

  const brandIdMap = new Map<string, string>();
  if (brandRes.data) {
    brandIdMap.set(
      String((brandRes.data as { slug: string }).slug),
      String((brandRes.data as { id: string }).id)
    );
  }
  const catIdMap = new Map<string, string>();
  if (catRes.data) {
    catIdMap.set(
      String((catRes.data as { slug: string }).slug),
      String((catRes.data as { id: string }).id)
    );
  }

  const row = productToRow(product, brandIdMap, catIdMap);
  const { data, error } = await supabase
    .from("admin_products")
    .upsert(row, { onConflict: "id" })
    .select("*")
    .single();

  if (error) return handleError(error);

  // Best-effort sync to relational product_translations table
  if (product.translations) {
    const translationRows = (["en", "ar"] as const)
      .map((loc) => {
        const t = product.translations?.[loc];
        if (!t) return null;
        return {
          product_id: product.id,
          locale: loc,
          name: t.name ?? null,
          short_description: t.shortDescription ?? null,
          description: t.description ?? null,
          highlights: t.highlights ?? [],
          specs: t.specs ?? [],
        };
      })
      .filter((row): row is NonNullable<typeof row> => row !== null);

    if (translationRows.length > 0) {
      await supabase
        .from("product_translations")
        .upsert(translationRows, { onConflict: "product_id,locale" });
    }
  }

  return { ok: true, data: rowToProduct(data as Record<string, unknown>) };
}

export async function deleteProductInSupabase(
  id: string
): Promise<CrudResult<{ id: string; softDeleted: boolean }>> {
  return safeDeleteRow("admin_products", id);
}

/* ============================================================================
 * CATEGORIES
 * ========================================================================== */

export async function listCategoriesFromSupabase(): Promise<CrudResult<AdminCategory[]>> {
  const supabase = getSupabaseAdminClient();
  if (!supabase) return unconfiguredResult();

  const { data, error } = await supabase
    .from("admin_categories")
    .select("*")
    .is("deleted_at", null)
    .order("display_order", { ascending: true });

  if (error) return handleError(error);
  return {
    ok: true,
    data: (data ?? []).map((r) => rowToCategory(r as Record<string, unknown>)),
  };
}

export async function upsertCategoryInSupabase(
  category: AdminCategory
): Promise<CrudResult<AdminCategory>> {
  const supabase = getSupabaseAdminClient();
  if (!supabase) return unconfiguredResult();

  const { data, error } = await supabase
    .from("admin_categories")
    .upsert(categoryToRow(category), { onConflict: "id" })
    .select("*")
    .single();

  if (error) return handleError(error);
  return { ok: true, data: rowToCategory(data as Record<string, unknown>) };
}

export async function deleteCategoryInSupabase(
  id: string
): Promise<CrudResult<{ id: string; softDeleted: boolean }>> {
  return safeDeleteRow("admin_categories", id);
}

/* ============================================================================
 * BRANDS
 * ========================================================================== */

export async function listBrandsFromSupabase(): Promise<CrudResult<AdminBrand[]>> {
  const supabase = getSupabaseAdminClient();
  if (!supabase) return unconfiguredResult();

  const { data, error } = await supabase
    .from("admin_brands")
    .select("*")
    .is("deleted_at", null)
    .order("display_name", { ascending: true });

  if (error) return handleError(error);
  return {
    ok: true,
    data: (data ?? []).map((r) => rowToBrand(r as Record<string, unknown>)),
  };
}

export async function upsertBrandInSupabase(
  brand: AdminBrand
): Promise<CrudResult<AdminBrand>> {
  const supabase = getSupabaseAdminClient();
  if (!supabase) return unconfiguredResult();

  const { data, error } = await supabase
    .from("admin_brands")
    .upsert(brandToRow(brand), { onConflict: "id" })
    .select("*")
    .single();

  if (error) return handleError(error);

  // Sync N-N brand_categories (best-effort)
  if (Array.isArray(brand.categorySlugs)) {
    const { data: catRows } = await supabase
      .from("admin_categories")
      .select("id,slug")
      .in("slug", brand.categorySlugs);

    await supabase.from("brand_categories").delete().eq("brand_id", brand.id);
    if (catRows && catRows.length > 0) {
      const links = catRows.map((c) => ({
        brand_id: brand.id,
        category_id: String((c as { id: string }).id),
      }));
      await supabase
        .from("brand_categories")
        .upsert(links, { onConflict: "brand_id,category_id" });
    }
  }

  return { ok: true, data: rowToBrand(data as Record<string, unknown>) };
}

export async function deleteBrandInSupabase(
  id: string
): Promise<CrudResult<{ id: string; softDeleted: boolean }>> {
  return safeDeleteRow("admin_brands", id);
}

/* ============================================================================
 * PROMOTIONS
 * ========================================================================== */

export async function listPromotionsFromSupabase(): Promise<CrudResult<AdminPromotion[]>> {
  const supabase = getSupabaseAdminClient();
  if (!supabase) return unconfiguredResult();

  const { data, error } = await supabase
    .from("admin_promotions")
    .select("*")
    .is("deleted_at", null)
    .order("updated_at", { ascending: false });

  if (error) return handleError(error);
  return {
    ok: true,
    data: (data ?? []).map((r) => rowToPromotion(r as Record<string, unknown>)),
  };
}

export async function upsertPromotionInSupabase(
  promo: AdminPromotion
): Promise<CrudResult<AdminPromotion>> {
  const supabase = getSupabaseAdminClient();
  if (!supabase) return unconfiguredResult();

  const { data, error } = await supabase
    .from("admin_promotions")
    .upsert(promotionToRow(promo), { onConflict: "id" })
    .select("*")
    .single();

  if (error) return handleError(error);

  // Sync N-N promotion_products (best-effort)
  const productIds = Array.from(
    new Set([
      ...(promo.productId ? [promo.productId] : []),
      ...(promo.productIds ?? []),
    ])
  );
  await supabase.from("promotion_products").delete().eq("promotion_id", promo.id);
  if (productIds.length > 0) {
    const links = productIds.map((pid) => ({
      promotion_id: promo.id,
      product_id: pid,
    }));
    await supabase
      .from("promotion_products")
      .upsert(links, { onConflict: "promotion_id,product_id" });
  }

  return { ok: true, data: rowToPromotion(data as Record<string, unknown>) };
}

export async function deletePromotionInSupabase(
  id: string
): Promise<CrudResult<{ id: string; softDeleted: boolean }>> {
  return safeDeleteRow("admin_promotions", id);
}

/* ============================================================================
 * CUSTOMERS
 * ========================================================================== */

export async function listCustomersFromSupabase(): Promise<CrudResult<AdminCustomer[]>> {
  const supabase = getSupabaseAdminClient();
  if (!supabase) return unconfiguredResult();

  const { data, error } = await supabase
    .from("admin_customers")
    .select("*")
    .is("deleted_at", null)
    .order("created_at", { ascending: false });

  if (error) return handleError(error);
  return {
    ok: true,
    data: (data ?? []).map((r) => rowToCustomer(r as Record<string, unknown>)),
  };
}

export async function upsertCustomerInSupabase(
  customer: AdminCustomer
): Promise<CrudResult<AdminCustomer>> {
  const supabase = getSupabaseAdminClient();
  if (!supabase) return unconfiguredResult();

  const { data, error } = await supabase
    .from("admin_customers")
    .upsert(customerToRow(customer), { onConflict: "id" })
    .select("*")
    .single();

  if (error) return handleError(error);
  return { ok: true, data: rowToCustomer(data as Record<string, unknown>) };
}

export async function deleteCustomerInSupabase(
  id: string
): Promise<CrudResult<{ id: string; softDeleted: boolean }>> {
  return safeDeleteRow("admin_customers", id);
}

/* ============================================================================
 * SETTINGS & STOCK MOVEMENTS
 * ========================================================================== */

export async function getSettingsFromSupabase(): Promise<CrudResult<AdminSettings>> {
  const supabase = getSupabaseAdminClient();
  if (!supabase) return unconfiguredResult();

  const { data, error } = await supabase
    .from("store_settings")
    .select("*")
    .eq("id", "default")
    .maybeSingle();

  if (error) return handleError(error);
  return {
    ok: true,
    data: rowToSettings(data as Record<string, unknown> | null, DEFAULT_ADMIN_SETTINGS),
  };
}

export async function saveSettingsToSupabase(
  settings: AdminSettings
): Promise<CrudResult<AdminSettings>> {
  const supabase = getSupabaseAdminClient();
  if (!supabase) return unconfiguredResult();

  const { error } = await supabase
    .from("store_settings")
    .upsert(settingsToRow(settings), { onConflict: "id" });

  if (error) return handleError(error);
  return { ok: true, data: settings };
}

export async function listStockMovementsFromSupabase(
  productId?: string,
  limit = 100
): Promise<CrudResult<StockMovementRecord[]>> {
  const supabase = getSupabaseAdminClient();
  if (!supabase) return unconfiguredResult();

  let query = supabase
    .from("stock_movements")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(Math.min(500, Math.max(1, limit)));

  if (productId) {
    query = query.eq("product_id", productId);
  }

  const { data, error } = await query;
  if (error) return handleError(error);

  return {
    ok: true,
    data: (data ?? []).map((r) => rowToStockMovement(r as Record<string, unknown>)),
  };
}

import type {
  BrandOrigin,
  TranslationsMap,
  WarrantyDurationUnit,
  WarrantyType,
} from "@/types/ecommerce";
import { resolveProductWarranty } from "@/data/warranty";
import type {
  AdminBrand,
  AdminCategory,
  AdminCustomer,
  AdminOrder,
  AdminPaymentRecord,
  AdminProduct,
  AdminPromotion,
  AdminSettings,
  OrderStatusHistoryEntry,
  StockMovementRecord,
} from "@/lib/admin/types";

type RowRecord = Record<string, unknown>;

interface WarrantyMetaPayload {
  brandOrigin?: BrandOrigin;
  warrantyType?: WarrantyType;
  warrantyDuration?: number;
  warrantyUnit?: WarrantyDurationUnit;
}

function packTranslationsWithWarranty(
  translations: TranslationsMap | undefined,
  meta: WarrantyMetaPayload
): Record<string, unknown> {
  return {
    ...(translations ?? {}),
    __warranty: {
      brandOrigin: meta.brandOrigin,
      warrantyType: meta.warrantyType,
      warrantyDuration: meta.warrantyDuration,
      warrantyUnit: meta.warrantyUnit,
    },
  };
}

function unpackTranslationsAndWarranty(raw: unknown): {
  translations?: TranslationsMap;
  warrantyMeta: WarrantyMetaPayload;
} {
  if (!raw || typeof raw !== "object") {
    return { translations: undefined, warrantyMeta: {} };
  }
  const obj = { ...(raw as Record<string, unknown>) };
  const wRaw = obj.__warranty;
  delete obj.__warranty;

  const warrantyMeta: WarrantyMetaPayload =
    wRaw && typeof wRaw === "object" ? (wRaw as WarrantyMetaPayload) : {};

  const translations =
    Object.keys(obj).length > 0 ? (obj as TranslationsMap) : undefined;

  return { translations, warrantyMeta };
}

export function categoryToRow(c: AdminCategory): RowRecord {
  return {
    id: c.id,
    slug: c.slug,
    name: c.name,
    description: c.description,
    image: c.image,
    product_count: c.productCount,
    display_order: typeof c.displayOrder === "number" ? c.displayOrder : 0,
    featured: c.featured,
    active: c.active,
    sub_categories: c.subCategories ?? [],
    translations: c.translations ?? {},
    created_at: c.createdAtISO ?? c.updatedAtISO,
    updated_at: c.updatedAtISO,
    deleted_at: c.deletedAt ?? null,
  };
}

export function rowToCategory(r: RowRecord): AdminCategory {
  return {
    id: String(r.id),
    slug: String(r.slug),
    name: String(r.name),
    description: String(r.description ?? ""),
    image: String(r.image ?? ""),
    productCount: Number(r.product_count ?? 0),
    displayOrder: r.display_order !== undefined && r.display_order !== null ? Number(r.display_order) : 0,
    featured: Boolean(r.featured),
    active: Boolean(r.active),
    subCategories: Array.isArray(r.sub_categories)
      ? (r.sub_categories as AdminCategory["subCategories"])
      : [],
    translations:
      r.translations && typeof r.translations === "object"
        ? (r.translations as TranslationsMap)
        : undefined,
    createdAtISO: r.created_at ? String(r.created_at) : undefined,
    updatedAtISO: String(r.updated_at ?? new Date().toISOString()),
    deletedAt: r.deleted_at ? String(r.deleted_at) : null,
  };
}

export function brandToRow(b: AdminBrand): RowRecord {
  const resolved = resolveProductWarranty({
    brandSlug: b.slug,
    brand: b.displayName,
    brandOrigin: b.brandOrigin,
    warrantyType: b.warrantyType,
    warrantyDuration: b.warrantyDuration,
    warrantyUnit: b.warrantyUnit,
    warrantyMonths: b.warrantyMonths,
  });
  return {
    id: b.id,
    slug: b.slug,
    name: b.displayName,
    display_name: b.displayName,
    wordmark: b.wordmark,
    tagline: b.tagline,
    description: b.description,
    style_variant: b.styleVariant,
    official_badge: Boolean(b.officialBadge),
    popular: Boolean(b.popular),
    warranty_months: resolved.warrantyMonthsCompat,
    category_slugs: b.categorySlugs ?? [],
    logo_url: b.logoUrl ?? null,
    website: b.website ?? null,
    active: b.active,
    featured: b.featured,
    translations: packTranslationsWithWarranty(b.translations, {
      brandOrigin: resolved.origin,
      warrantyType: resolved.warrantyType,
      warrantyDuration: resolved.duration,
      warrantyUnit: resolved.unit,
    }),
    created_at: b.createdAtISO ?? b.updatedAtISO,
    updated_at: b.updatedAtISO,
    deleted_at: b.deletedAt ?? null,
  };
}

export function rowToBrand(r: RowRecord): AdminBrand {
  const { translations, warrantyMeta } = unpackTranslationsAndWarranty(r.translations);
  const slug = String(r.slug);
  const displayName = String(r.display_name ?? r.name ?? "");
  const resolved = resolveProductWarranty({
    brandSlug: slug,
    brand: displayName,
    brandOrigin: warrantyMeta.brandOrigin,
    warrantyType: warrantyMeta.warrantyType,
    warrantyDuration: warrantyMeta.warrantyDuration,
    warrantyUnit: warrantyMeta.warrantyUnit,
    warrantyMonths:
      r.warranty_months !== undefined && r.warranty_months !== null
        ? Number(r.warranty_months)
        : undefined,
  });
  return {
    id: String(r.id),
    slug,
    displayName,
    wordmark: String(r.wordmark),
    tagline: String(r.tagline ?? ""),
    description: String(r.description ?? ""),
    styleVariant: String(r.style_variant ?? "default") as AdminBrand["styleVariant"],
    officialBadge: Boolean(r.official_badge),
    popular: Boolean(r.popular),
    brandOrigin: resolved.origin,
    warrantyType: resolved.warrantyType,
    warrantyDuration: resolved.duration,
    warrantyUnit: resolved.unit,
    warrantyMonths: resolved.warrantyMonthsCompat,
    categorySlugs: Array.isArray(r.category_slugs)
      ? (r.category_slugs as string[])
      : [],
    logoUrl: r.logo_url ? String(r.logo_url) : undefined,
    website: r.website ? String(r.website) : undefined,
    active: Boolean(r.active),
    featured: Boolean(r.featured),
    translations,
    createdAtISO: r.created_at ? String(r.created_at) : undefined,
    updatedAtISO: String(r.updated_at ?? new Date().toISOString()),
    deletedAt: r.deleted_at ? String(r.deleted_at) : null,
  };
}

export function brandCategoriesToRows(
  brands: AdminBrand[],
  categories: AdminCategory[]
): Array<{ brand_id: string; category_id: string }> {
  const catBySlug = new Map(categories.map((c) => [c.slug, c.id]));
  const rows: Array<{ brand_id: string; category_id: string }> = [];
  for (const b of brands) {
    if (b.deletedAt) continue;
    for (const slug of b.categorySlugs ?? []) {
      const categoryId = catBySlug.get(slug);
      if (categoryId) {
        rows.push({ brand_id: b.id, category_id: categoryId });
      }
    }
  }
  return rows;
}

export function productToRow(
  p: AdminProduct,
  brandIdBySlug?: Map<string, string>,
  categoryIdBySlug?: Map<string, string>
): RowRecord {
  const specsList =
    p.specs && typeof p.specs === "object"
      ? Object.entries(p.specs).map(([key, value]) => ({ key, value }))
      : [];

  const resolved = resolveProductWarranty(p);
  return {
    id: p.id,
    slug: p.slug,
    sku: p.sku,
    name: p.name,
    brand: p.brand,
    brand_slug: p.brandSlug,
    brand_id: brandIdBySlug?.get(p.brandSlug) ?? null,
    category_slug: p.categorySlug,
    category_id: categoryIdBySlug?.get(p.categorySlug) ?? null,
    category_name: p.categoryName,
    sub_category_slug: p.subCategorySlug ?? null,
    price_da: p.priceDA,
    original_price_da: p.originalPriceDA ?? null,
    monthly_price_da: p.monthlyPriceDA,
    price_eur: p.priceEUR ?? null,
    discount_percent: p.discountPercent ?? null,
    badge: p.badge ?? null,
    badge_label: p.badgeLabel ?? null,
    rating: p.rating,
    review_count: p.reviewCount,
    image: p.image,
    gallery: p.gallery ?? [p.image],
    in_stock: p.stockQuantity > 0 ? p.inStock : false,
    stock_quantity: Math.max(0, p.stockQuantity),
    low_stock_threshold: Math.max(0, p.lowStockThreshold),
    warranty_months: resolved.warrantyMonthsCompat,
    is_promo: Boolean(p.isPromo),
    featured: Boolean(p.featured),
    active: p.active !== false,
    short_description: p.shortDescription ?? "",
    description: p.description ?? "",
    specs: specsList,
    highlights: p.highlights ?? [],
    colors: p.colors ?? [],
    translations: packTranslationsWithWarranty(p.translations, {
      brandOrigin: resolved.origin,
      warrantyType: resolved.warrantyType,
      warrantyDuration: resolved.duration,
      warrantyUnit: resolved.unit,
    }),
    created_at: p.createdAtISO ?? p.updatedAtISO,
    updated_at: p.updatedAtISO,
    deleted_at: p.deletedAt ?? null,
    is_demo: Boolean(p.isDemo),
  };
}

export function rowToProduct(r: RowRecord): AdminProduct {
  let specsObj: Record<string, string> | undefined;
  if (Array.isArray(r.specs) && r.specs.length > 0) {
    specsObj = {};
    for (const entry of r.specs as Array<{ key?: unknown; value?: unknown }>) {
      if (entry?.key) specsObj[String(entry.key)] = String(entry.value ?? "");
    }
  } else if (r.specs && typeof r.specs === "object" && !Array.isArray(r.specs)) {
    specsObj = r.specs as Record<string, string>;
  }

  const { translations, warrantyMeta } = unpackTranslationsAndWarranty(r.translations);
  const brandSlug = String(r.brand_slug);
  const brand = String(r.brand);
  const resolved = resolveProductWarranty({
    brandSlug,
    brand,
    brandOrigin: warrantyMeta.brandOrigin,
    warrantyType: warrantyMeta.warrantyType,
    warrantyDuration: warrantyMeta.warrantyDuration,
    warrantyUnit: warrantyMeta.warrantyUnit,
    warrantyMonths:
      r.warranty_months !== undefined && r.warranty_months !== null
        ? Number(r.warranty_months)
        : undefined,
  });

  return {
    id: String(r.id),
    slug: String(r.slug),
    sku: String(r.sku),
    name: String(r.name),
    brand,
    brandSlug,
    categorySlug: String(r.category_slug),
    categoryName: String(r.category_name),
    subCategorySlug: r.sub_category_slug ? String(r.sub_category_slug) : undefined,
    priceDA: Number(r.price_da),
    originalPriceDA:
      r.original_price_da !== null && r.original_price_da !== undefined
        ? Number(r.original_price_da)
        : undefined,
    monthlyPriceDA: Number(r.monthly_price_da),
    priceEUR:
      r.price_eur !== null && r.price_eur !== undefined
        ? Number(r.price_eur)
        : undefined,
    discountPercent:
      r.discount_percent !== null && r.discount_percent !== undefined
        ? Number(r.discount_percent)
        : undefined,
    badge: r.badge ? (String(r.badge) as AdminProduct["badge"]) : undefined,
    badgeLabel: r.badge_label ? String(r.badge_label) : undefined,
    rating: Number(r.rating ?? 4.8),
    reviewCount: Number(r.review_count ?? 0),
    image: String(r.image),
    gallery: Array.isArray(r.gallery) ? (r.gallery as string[]) : [String(r.image)],
    inStock: Boolean(r.in_stock),
    stockQuantity: Number(r.stock_quantity ?? 0),
    lowStockThreshold: Number(r.low_stock_threshold ?? 4),
    brandOrigin: resolved.origin,
    warrantyType: resolved.warrantyType,
    warrantyDuration: resolved.duration,
    warrantyUnit: resolved.unit,
    warrantyMonths: resolved.warrantyMonthsCompat,
    isPromo: Boolean(r.is_promo),
    featured: r.featured !== undefined ? Boolean(r.featured) : undefined,
    active: r.active !== undefined ? Boolean(r.active) : true,
    shortDescription: r.short_description ? String(r.short_description) : undefined,
    description: String(r.description ?? ""),
    specs: specsObj,
    highlights: Array.isArray(r.highlights) ? (r.highlights as string[]) : [],
    colors: Array.isArray(r.colors) ? (r.colors as string[]) : [],
    translations,
    createdAtISO: r.created_at ? String(r.created_at) : undefined,
    updatedAtISO: String(r.updated_at ?? new Date().toISOString()),
    deletedAt: r.deleted_at ? String(r.deleted_at) : null,
    isDemo: Boolean(r.is_demo),
  };
}

export function promotionToRow(pr: AdminPromotion): RowRecord {
  const dbDiscountType =
    pr.discountType === "fixed_amount" ? "fixed" : "percent";
  const discountValue =
    typeof pr.discountValue === "number"
      ? pr.discountValue
      : dbDiscountType === "fixed"
        ? Math.max(0, pr.originalPriceDA - pr.promoPriceDA)
        : pr.discountPercent;

  return {
    id: pr.id,
    slug: pr.slug,
    title: pr.title,
    description: pr.description ?? "",
    brand: pr.brand,
    product_id: pr.productId ?? null,
    category_key: pr.categoryKey,
    category_name: pr.categoryName,
    discount_type: dbDiscountType,
    discount_value: discountValue,
    original_price_da: pr.originalPriceDA,
    promo_price_da: pr.promoPriceDA,
    discount_percent: pr.discountPercent,
    code: pr.code ?? null,
    stock_label: pr.stockLabel,
    image: pr.image,
    highlights: pr.highlights ?? [],
    starts_at: pr.startsAt,
    ends_at: pr.endsAt,
    active: pr.active,
    translations: pr.translations ?? {},
    created_at: pr.createdAtISO ?? new Date().toISOString(),
    updated_at: pr.updatedAtISO ?? new Date().toISOString(),
    deleted_at: pr.deletedAt ?? null,
    is_demo: Boolean(pr.isDemo),
  };
}

export function rowToPromotion(r: RowRecord): AdminPromotion {
  const rawType = String(r.discount_type ?? "percent");
  return {
    id: String(r.id),
    slug: String(r.slug),
    title: String(r.title),
    description: r.description ? String(r.description) : undefined,
    brand: String(r.brand),
    productId: r.product_id ? String(r.product_id) : undefined,
    categoryKey: String(r.category_key) as AdminPromotion["categoryKey"],
    categoryName: String(r.category_name),
    discountType: rawType === "fixed" ? "fixed_amount" : "percentage",
    discountValue:
      r.discount_value !== undefined && r.discount_value !== null
        ? Number(r.discount_value)
        : undefined,
    originalPriceDA: Number(r.original_price_da),
    promoPriceDA: Number(r.promo_price_da),
    discountPercent: Number(r.discount_percent),
    code: r.code ? String(r.code) : undefined,
    stockLabel: String(r.stock_label ?? "En stock"),
    image: String(r.image),
    highlights: Array.isArray(r.highlights) ? (r.highlights as string[]) : [],
    startsAt: String(r.starts_at),
    endsAt: String(r.ends_at),
    active: Boolean(r.active),
    translations:
      r.translations && typeof r.translations === "object"
        ? (r.translations as TranslationsMap)
        : undefined,
    createdAtISO: r.created_at ? String(r.created_at) : undefined,
    updatedAtISO: r.updated_at ? String(r.updated_at) : undefined,
    deletedAt: r.deleted_at ? String(r.deleted_at) : null,
    isDemo: Boolean(r.is_demo),
  };
}

export function promotionProductsToRows(
  promotions: AdminPromotion[],
  validProductIds: Set<string>
): Array<{ promotion_id: string; product_id: string }> {
  const rows: Array<{ promotion_id: string; product_id: string }> = [];
  for (const promo of promotions) {
    if (promo.deletedAt) continue;
    const targets = new Set<string>();
    if (promo.productId && validProductIds.has(promo.productId)) {
      targets.add(promo.productId);
    }
    for (const pid of promo.productIds ?? []) {
      if (validProductIds.has(pid)) targets.add(pid);
    }
    for (const productId of targets) {
      rows.push({ promotion_id: promo.id, product_id: productId });
    }
  }
  return rows;
}

export function customerToRow(c: AdminCustomer): RowRecord {
  return {
    id: c.id,
    full_name: c.fullName,
    phone: c.phone,
    email: c.email ?? null,
    wilaya: c.wilaya,
    commune: c.commune,
    address: c.address,
    notes: c.notes ?? null,
    created_at: c.createdAtISO,
    updated_at: c.updatedAtISO ?? c.createdAtISO,
    deleted_at: c.deletedAt ?? null,
    is_demo: Boolean(c.isDemo),
  };
}

export function rowToCustomer(r: RowRecord): AdminCustomer {
  return {
    id: String(r.id),
    authUserId: r.auth_user_id ? String(r.auth_user_id) : undefined,
    fullName: String(r.full_name),
    phone: String(r.phone),
    email: r.email ? String(r.email) : undefined,
    wilaya: String(r.wilaya),
    commune: String(r.commune ?? ""),
    address: String(r.address ?? ""),
    notes: r.notes ? String(r.notes) : undefined,
    createdAtISO: String(r.created_at ?? new Date().toISOString()),
    updatedAtISO: r.updated_at ? String(r.updated_at) : undefined,
    deletedAt: r.deleted_at ? String(r.deleted_at) : null,
    isDemo: Boolean(r.is_demo),
  };
}

export function orderToRow(o: AdminOrder): RowRecord {
  return {
    id: o.id,
    reference: o.reference,
    customer_id: o.customerId ?? null,
    created_at: o.createdAtISO,
    updated_at: o.updatedAtISO,
    deleted_at: o.deletedAt ?? null,
    status: o.status,
    payment_status: o.paymentStatus,
    formula: o.formula,
    customer: o.customer,
    items: o.items,
    subtotal_da: typeof o.subtotalDA === "number" ? o.subtotalDA : o.totalDA,
    shipping_fee_da: typeof o.shippingFeeDA === "number" ? o.shippingFeeDA : 0,
    total_da: o.totalDA,
    declared_advance_da: typeof o.declaredAdvanceDA === "number" ? o.declaredAdvanceDA : 0,
    paid_da: o.paidDA,
    remaining_da: o.remainingDA,
    currency: o.currency ?? "DZD",
    total_eur: o.totalEUR ?? null,
    advance_eur: o.advanceEUR ?? null,
    rest_eur: o.restEUR ?? null,
    cash_payment_method: o.cashPaymentMethod ?? null,
    advance_payment_method: o.advancePaymentMethod ?? null,
    balance_method: o.balanceMethod ?? null,
    baridimob_ref: o.baridimobRef ?? null,
    receipt_file_name: o.receiptFileName ?? null,
    baridimob_payer: o.baridimobPayer ?? null,
    edahabia_payer: o.edahabiaPayer ?? null,
    international_payer: o.internationalPayer ?? null,
    due_date_label: o.dueDateLabel ?? null,
    installment_months: o.installmentMonths ?? null,
    installment_paid_months: o.installmentPaidMonths ?? null,
    preferred_installment_channel: o.preferredInstallmentChannel ?? null,
    notes: o.notes ?? null,
    is_demo: Boolean(o.isDemo),
    source: o.source,
  };
}

export function orderItemsToRows(
  order: AdminOrder,
  validProductIds?: Set<string>
): RowRecord[] {
  return (order.items ?? []).map((item) => {
    const qty = Math.max(1, Number(item.quantity ?? 1));
    const unitPrice = Math.max(0, Number(item.product?.priceDA ?? 0));
    const prodId = item.product?.id;
    return {
      order_id: order.id,
      product_id: prodId && (!validProductIds || validProductIds.has(prodId)) ? prodId : null,
      product_slug: String(item.product?.slug ?? prodId ?? "produit"),
      product_name: String(item.product?.name ?? "Produit"),
      brand: String(item.product?.brand ?? "Électroménager Monde"),
      sku: null,
      image: String(item.product?.image ?? ""),
      formula: Number(item.formula ?? order.formula),
      selected_color: item.selectedColor ?? null,
      quantity: qty,
      unit_price_da: unitPrice,
      line_total_da: unitPrice * qty,
      warranty_months: resolveProductWarranty(item.product).warrantyMonthsCompat,
    };
  });
}

export function rowToOrderStatusHistory(r: RowRecord): OrderStatusHistoryEntry {
  return {
    id: String(r.id),
    orderId: String(r.order_id),
    previousStatus: r.previous_status
      ? (String(r.previous_status) as OrderStatusHistoryEntry["previousStatus"])
      : undefined,
    newStatus: String(r.new_status) as OrderStatusHistoryEntry["newStatus"],
    note: r.note ? String(r.note) : undefined,
    changedBy: r.changed_by ? String(r.changed_by) : undefined,
    changedAtISO: String(r.changed_at ?? new Date().toISOString()),
  };
}

export function rowToPaymentRecord(r: RowRecord): AdminPaymentRecord {
  const dbStatus = String(r.status ?? "en_attente");
  const status: AdminPaymentRecord["status"] =
    dbStatus === "valide"
      ? "confirme"
      : (dbStatus as AdminPaymentRecord["status"]);

  return {
    id: String(r.id),
    orderId: String(r.order_id),
    amountDA: Number(r.amount_da_equivalent ?? r.amount ?? 0),
    amountEUR:
      String(r.currency ?? "DZD") === "EUR" ? Number(r.amount ?? 0) : undefined,
    currency: (String(r.currency ?? "DZD") as "DZD" | "EUR"),
    paymentMethod: String(r.payment_method ?? "cod") as AdminPaymentRecord["paymentMethod"],
    transactionRef: r.transaction_ref ? String(r.transaction_ref) : undefined,
    receiptFileName: r.receipt_url ? String(r.receipt_url) : undefined,
    status,
    paidAtISO: String(r.paid_at ?? r.created_at ?? new Date().toISOString()),
    notes: r.notes ? String(r.notes) : undefined,
    createdAtISO: String(r.created_at ?? new Date().toISOString()),
  };
}

export function rowToStockMovement(r: RowRecord): StockMovementRecord {
  const reason = String(r.reason ?? "manual_adjustment");
  const movementType: StockMovementRecord["movementType"] =
    reason === "order_created"
      ? "reservation"
      : reason === "order_cancelled"
        ? "annulation"
        : reason === "restock"
          ? "entree"
          : "ajustement";

  return {
    id: String(r.id),
    productId: String(r.product_id),
    orderId: r.reference_id ? String(r.reference_id) : undefined,
    movementType,
    quantityDelta: Number(r.quantity_delta ?? 0),
    previousQuantity: Number(r.previous_quantity ?? 0),
    newQuantity: Number(r.new_quantity ?? 0),
    reason: r.note ? String(r.note) : reason,
    createdAtISO: String(r.created_at ?? new Date().toISOString()),
  };
}

export function rowToOrder(r: RowRecord): AdminOrder {
  return {
    id: String(r.id),
    reference: String(r.reference),
    customerId: r.customer_id ? String(r.customer_id) : undefined,
    userId: r.user_id ? String(r.user_id) : undefined,
    createdAtISO: String(r.created_at ?? new Date().toISOString()),
    updatedAtISO: String(r.updated_at ?? new Date().toISOString()),
    deletedAt: r.deleted_at ? String(r.deleted_at) : null,
    status: String(r.status) as AdminOrder["status"],
    paymentStatus: String(r.payment_status) as AdminOrder["paymentStatus"],
    formula: Number(r.formula) as AdminOrder["formula"],
    customer: r.customer as AdminOrder["customer"],
    items: Array.isArray(r.items) ? (r.items as AdminOrder["items"]) : [],
    subtotalDA:
      r.subtotal_da !== null && r.subtotal_da !== undefined
        ? Number(r.subtotal_da)
        : undefined,
    shippingFeeDA:
      r.shipping_fee_da !== null && r.shipping_fee_da !== undefined
        ? Number(r.shipping_fee_da)
        : undefined,
    totalDA: Number(r.total_da),
    declaredAdvanceDA:
      r.declared_advance_da !== null && r.declared_advance_da !== undefined
        ? Number(r.declared_advance_da)
        : undefined,
    paidDA: Number(r.paid_da ?? 0),
    remainingDA: Number(r.remaining_da ?? 0),
    currency: r.currency ? (String(r.currency) as AdminOrder["currency"]) : undefined,
    totalEUR:
      r.total_eur !== null && r.total_eur !== undefined ? Number(r.total_eur) : undefined,
    advanceEUR:
      r.advance_eur !== null && r.advance_eur !== undefined
        ? Number(r.advance_eur)
        : undefined,
    restEUR:
      r.rest_eur !== null && r.rest_eur !== undefined ? Number(r.rest_eur) : undefined,
    cashPaymentMethod: r.cash_payment_method
      ? (String(r.cash_payment_method) as AdminOrder["cashPaymentMethod"])
      : undefined,
    advancePaymentMethod: r.advance_payment_method
      ? (String(r.advance_payment_method) as AdminOrder["advancePaymentMethod"])
      : undefined,
    balanceMethod: r.balance_method
      ? (String(r.balance_method) as AdminOrder["balanceMethod"])
      : undefined,
    baridimobRef: r.baridimob_ref ? String(r.baridimob_ref) : undefined,
    receiptFileName: r.receipt_file_name ? String(r.receipt_file_name) : undefined,
    baridimobPayer: (r.baridimob_payer as AdminOrder["baridimobPayer"]) ?? undefined,
    edahabiaPayer: (r.edahabia_payer as AdminOrder["edahabiaPayer"]) ?? undefined,
    internationalPayer:
      (r.international_payer as AdminOrder["internationalPayer"]) ?? undefined,
    dueDateLabel: r.due_date_label ? String(r.due_date_label) : undefined,
    installmentMonths:
      r.installment_months !== null && r.installment_months !== undefined
        ? Number(r.installment_months)
        : undefined,
    installmentPaidMonths:
      r.installment_paid_months !== null && r.installment_paid_months !== undefined
        ? Number(r.installment_paid_months)
        : undefined,
    preferredInstallmentChannel: r.preferred_installment_channel
      ? (String(
          r.preferred_installment_channel
        ) as AdminOrder["preferredInstallmentChannel"])
      : undefined,
    notes: r.notes ? String(r.notes) : undefined,
    isDemo: Boolean(r.is_demo),
    source: String(r.source ?? "storefront") as AdminOrder["source"],
  };
}

export function settingsToRow(settings: AdminSettings): RowRecord {
  return {
    id: "default",
    data: settings,
    updated_at: new Date().toISOString(),
  };
}

export function rowToSettings(
  r: RowRecord | null | undefined,
  fallback: AdminSettings
): AdminSettings {
  if (!r || !r.data || typeof r.data !== "object") return fallback;
  return { ...fallback, ...(r.data as Partial<AdminSettings>) };
}

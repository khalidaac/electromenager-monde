import type {
  BrandOrigin,
  WarrantyDurationUnit,
  WarrantyType,
} from "@/types/ecommerce";

export type WarrantyLocale = "fr" | "en" | "ar";

/**
 * Règles de garantie :
 * 1. Marques locales : Garantie de 24 mois (« Garantie des marques locales : 24 mois »).
 * 2. Marques importées : Garantie de marche de 24 heures (« Marques importées : garantie de marche de 24 heures »)
 *    permettant au client de vérifier le bon fonctionnement du produit dans les 24 heures suivant sa réception.
 */
export const LOCAL_WARRANTY_BRANDS = new Set<string>([
  "condor",
  "iris",
  "brandt",
  "samsung",
  "samsung-galaxy",
  "lg",
  "lg-electronics",
  "beko",
  "hisense",
  "tcl",
  "midea",
  "haier",
  "bosch",
  "whirlpool",
  "toshiba",
  "xiaomi",
  "redmi",
  "oppo",
  "realme",
  "honor",
]);

export const ALGERIA_OFFICIAL_24M_BRANDS = LOCAL_WARRANTY_BRANDS;

function normalizeBrandKey(brandSlugOrName: string): string {
  return brandSlugOrName
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-");
}

export function isLocalBrand(brandSlugOrName: string): boolean {
  if (!brandSlugOrName) return false;
  const key = normalizeBrandKey(brandSlugOrName);
  if (LOCAL_WARRANTY_BRANDS.has(key)) return true;
  const firstToken = key.split("-")[0];
  return LOCAL_WARRANTY_BRANDS.has(firstToken);
}

export function hasAlgeria24MWarranty(brandSlugOrName: string): boolean {
  return isLocalBrand(brandSlugOrName);
}

export function getDefaultBrandOrigin(brandSlugOrName: string): BrandOrigin {
  return isLocalBrand(brandSlugOrName) ? "local" : "imported";
}

export function getBrandWarrantyMonths(
  brandSlugOrName: string,
  originOverride?: BrandOrigin
): 24 | 0 {
  const origin = originOverride ?? getDefaultBrandOrigin(brandSlugOrName);
  return origin === "local" ? 24 : 0;
}

export interface ProductWarrantyFields {
  brandOrigin: BrandOrigin;
  warrantyType: WarrantyType;
  warrantyDuration: number;
  warrantyUnit: WarrantyDurationUnit;
  warrantyMonths: number;
}

export function buildWarrantyFieldsForOrigin(
  origin: BrandOrigin,
  customDuration?: number
): ProductWarrantyFields {
  const parsed =
    typeof customDuration === "number" && Number.isFinite(customDuration) && customDuration > 0
      ? Math.round(customDuration)
      : 24;

  if (origin === "local") {
    const months = Math.min(120, Math.max(1, parsed));
    return {
      brandOrigin: "local",
      warrantyType: "local_24m",
      warrantyDuration: months,
      warrantyUnit: "months",
      warrantyMonths: months,
    };
  }

  const hours = Math.min(168, Math.max(1, parsed));
  return {
    brandOrigin: "imported",
    warrantyType: "imported_24h",
    warrantyDuration: hours,
    warrantyUnit: "hours",
    warrantyMonths: 0,
  };
}

export function buildDefaultWarrantyFields(brandSlugOrName: string): ProductWarrantyFields {
  return buildWarrantyFieldsForOrigin(getDefaultBrandOrigin(brandSlugOrName));
}

export interface WarrantyInput {
  brandSlug?: string;
  brand?: string;
  brandOrigin?: BrandOrigin;
  warrantyType?: WarrantyType;
  warrantyDuration?: number;
  warrantyUnit?: WarrantyDurationUnit;
  warrantyMonths?: number;
}

export interface ResolvedProductWarranty {
  origin: BrandOrigin;
  isLocal: boolean;
  isImported: boolean;
  warrantyType: WarrantyType;
  duration: number;
  unit: WarrantyDurationUnit;
  warrantyMonthsCompat: number;
  originLabel: string;
  badgeLabel: string;
  ruleLabel: string;
  shortLabel: string;
  explanation: string;
  receiptCheckNote: string;
}

export function resolveProductWarranty(
  input: WarrantyInput | string,
  locale: WarrantyLocale = "fr"
): ResolvedProductWarranty {
  const obj: WarrantyInput =
    typeof input === "string" ? { brandSlug: input, brand: input } : input ?? {};

  const brandRef = obj.brandSlug || obj.brand || "";

  let origin: BrandOrigin;
  if (obj.brandOrigin === "local" || obj.brandOrigin === "imported") {
    origin = obj.brandOrigin;
  } else if (obj.warrantyType === "imported_24h" || obj.warrantyUnit === "hours") {
    origin = "imported";
  } else if (obj.warrantyType === "local_24m") {
    origin = "local";
  } else if (typeof obj.warrantyMonths === "number") {
    if (obj.warrantyMonths === 0 || obj.warrantyMonths === 12) {
      origin = "imported";
    } else if (obj.warrantyMonths >= 24) {
      origin = isLocalBrand(brandRef) || !brandRef ? "local" : "imported";
    } else {
      origin = getDefaultBrandOrigin(brandRef);
    }
  } else {
    origin = getDefaultBrandOrigin(brandRef);
  }

  const isLocal = origin === "local";
  const isImported = !isLocal;

  const duration = isLocal
    ? typeof obj.warrantyDuration === "number" && obj.warrantyDuration > 0 && obj.warrantyUnit !== "hours"
      ? Math.round(obj.warrantyDuration)
      : typeof obj.warrantyMonths === "number" && obj.warrantyMonths >= 24
        ? Math.round(obj.warrantyMonths)
        : 24
    : typeof obj.warrantyDuration === "number" && obj.warrantyDuration > 0 && obj.warrantyUnit === "hours"
      ? Math.round(obj.warrantyDuration)
      : 24;

  const unit: WarrantyDurationUnit = isLocal ? "months" : "hours";
  const warrantyType: WarrantyType = isLocal ? "local_24m" : "imported_24h";
  const warrantyMonthsCompat = isLocal ? duration : 0;

  if (locale === "en") {
    return {
      origin,
      isLocal,
      isImported,
      warrantyType,
      duration,
      unit,
      warrantyMonthsCompat,
      originLabel: isLocal ? "Local brand" : "Imported brand",
      badgeLabel: isLocal
        ? `${duration}-Month Warranty`
        : `Testing Warranty: ${duration} Hours`,
      ruleLabel: isLocal
        ? `Local brands warranty: ${duration} months`
        : `Imported brands: ${duration}-hour testing warranty`,
      shortLabel: isLocal ? `${duration}m` : `${duration}h test`,
      explanation: isLocal
        ? `Local brands warranty: ${duration} months with official after-sales coverage across Algeria.`
        : `Imported brands: ${duration}-hour testing warranty. You have ${duration} hours after delivery to verify the product operates properly.`,
      receiptCheckNote: isLocal
        ? `Official ${duration}-month local brand coverage`
        : `${duration}h after receipt to verify proper operation`,
    };
  }

  if (locale === "ar") {
    return {
      origin,
      isLocal,
      isImported,
      warrantyType,
      duration,
      unit,
      warrantyMonthsCompat,
      originLabel: isLocal ? "علامة محلية" : "علامة مستوردة",
      badgeLabel: isLocal
        ? `ضمان ${duration} شهراً`
        : `ضمان التشغيل: ${duration} ساعة`,
      ruleLabel: isLocal
        ? `ضمان العلامات المحلية: ${duration} شهراً`
        : `العلامات المستوردة: ضمان التشغيل لمدة ${duration} ساعة`,
      shortLabel: isLocal ? `${duration} شهراً` : `${duration} سا تشغيل`,
      explanation: isLocal
        ? `ضمان العلامات المحلية: ${duration} شهراً مع خدمة ما بعد البيع الرسمية.`
        : `العلامات المستوردة: ضمان التشغيل لمدة ${duration} ساعة. لديك ${duration} ساعة بعد الاستلام للتحقق من حسن اشتغال المنتج.`,
      receiptCheckNote: isLocal
        ? `ضمان رسمي ${duration} شهراً للعلامة المحلية`
        : `${duration} ساعة بعد الاستلام للتحقق من حسن التشغيل`,
    };
  }

  return {
    origin,
    isLocal,
    isImported,
    warrantyType,
    duration,
    unit,
    warrantyMonthsCompat,
    originLabel: isLocal ? "Marque locale" : "Marque importée",
    badgeLabel: isLocal
      ? `Garantie ${duration} mois`
      : `Garantie de marche : ${duration} heures`,
    ruleLabel: isLocal
      ? `Garantie des marques locales : ${duration} mois`
      : `Marques importées : garantie de marche de ${duration} heures`,
    shortLabel: isLocal ? `${duration} mois` : `${duration}h marche`,
    explanation: isLocal
      ? `Garantie des marques locales : ${duration} mois avec prise en charge SAV officielle.`
      : `Marques importées : garantie de marche de ${duration} heures. Le client dispose de ${duration} heures pour vérifier le bon fonctionnement du produit après sa réception.`,
    receiptCheckNote: isLocal
      ? `Garantie marque locale ${duration} mois`
      : `${duration} heures après réception pour vérifier le bon fonctionnement`,
  };
}

export function getWarrantyBadgeText(
  input: WarrantyInput | string,
  locale: WarrantyLocale = "fr"
): string {
  return resolveProductWarranty(input, locale).badgeLabel;
}

export function getWarrantyShortText(
  input: WarrantyInput | string,
  locale: WarrantyLocale = "fr"
): string {
  return resolveProductWarranty(input, locale).shortLabel;
}

export const ALGERIA_WARRANTY_NOTE =
  "Garantie des marques locales : 24 mois. Marques importées : garantie de marche de 24 heures après réception.";

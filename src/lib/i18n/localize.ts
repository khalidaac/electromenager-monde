import type { AppLocale } from "@/i18n/routing";
import { LOCALE_METADATA } from "@/i18n/routing";
import type { Brand, Category, OfficialBrand, Product } from "@/types/ecommerce";
import type { AdminPromotion } from "@/lib/admin/types";
import {
  BADGE_TRANSLATIONS,
  BRAND_TAGLINE_TRANSLATIONS,
  CATEGORY_TRANSLATIONS,
  PRODUCT_SLUG_TRANSLATIONS,
  WILAYA_TRANSLATIONS,
} from "@/data/translations";

export function localizeBadgeLabel(
  badgeLabel: string | undefined,
  locale: AppLocale
): string | undefined {
  if (!badgeLabel) return undefined;
  if (locale === "fr") return badgeLabel;
  for (const [frKey, map] of Object.entries(BADGE_TRANSLATIONS)) {
    if (badgeLabel === frKey) {
      return map[locale] ?? badgeLabel;
    }
    if (badgeLabel.startsWith(`${frKey} `)) {
      const suffix = badgeLabel.slice(frKey.length);
      return `${map[locale] ?? frKey}${suffix}`;
    }
  }
  return badgeLabel;
}

export function localizeCategory<T extends Category>(
  category: T,
  locale: AppLocale
): T {
  if (locale === "fr") return category;
  const custom = category.translations?.[locale];
  const preset = CATEGORY_TRANSLATIONS[category.slug]?.[locale];
  return {
    ...category,
    name: custom?.name?.trim() || preset?.name || category.name,
    description:
      custom?.description?.trim() || preset?.description || category.description,
  };
}

export function localizeBrand<T extends Brand>(brand: T, locale: AppLocale): T {
  if (locale === "fr") return brand;
  const custom = brand.translations?.[locale];
  const presetTagline = BRAND_TAGLINE_TRANSLATIONS[brand.slug]?.[locale];
  return {
    ...brand,
    tagline: custom?.tagline?.trim() || presetTagline || brand.tagline,
  };
}

export function localizeOfficialBrand<T extends OfficialBrand>(
  brand: T,
  locale: AppLocale
): T {
  if (locale === "fr") return brand;
  const custom = brand.translations?.[locale];
  const presetTagline = BRAND_TAGLINE_TRANSLATIONS[brand.slug]?.[locale];
  if (!custom && !presetTagline) return brand;
  return {
    ...brand,
    ...(custom?.tagline?.trim() || presetTagline
      ? { tagline: custom?.tagline?.trim() || presetTagline }
      : {}),
    ...(custom?.description?.trim()
      ? { description: custom.description.trim() }
      : {}),
  };
}

export function localizeProduct<T extends Product>(
  product: T,
  locale: AppLocale
): T {
  if (locale === "fr") return product;
  const custom = product.translations?.[locale];
  const preset = PRODUCT_SLUG_TRANSLATIONS[product.slug]?.[locale];
  const catPreset = CATEGORY_TRANSLATIONS[product.categorySlug]?.[locale];

  return {
    ...product,
    name: custom?.name?.trim() || preset?.name || product.name,
    categoryName: catPreset?.name || product.categoryName,
    badgeLabel: localizeBadgeLabel(product.badgeLabel, locale),
    highlights:
      custom?.highlights && custom.highlights.length > 0
        ? custom.highlights
        : preset?.highlights && preset.highlights.length > 0
          ? preset.highlights
          : product.highlights,
    ...(custom?.description
      ? { description: custom.description }
      : {}),
    ...(custom?.shortDescription
      ? { shortDescription: custom.shortDescription }
      : {}),
  };
}

export function localizePromotion(
  promo: AdminPromotion,
  locale: AppLocale
): AdminPromotion {
  if (locale === "fr") return promo;
  const custom = promo.translations?.[locale];
  const catName =
    locale === "en"
      ? promo.categoryKey === "froid"
        ? "Refrigeration"
        : promo.categoryKey === "lavage"
          ? "Laundry"
          : promo.categoryKey === "cuisson"
            ? "Cooking"
            : promo.categoryKey === "climatisation"
              ? "Air Conditioning"
              : "TVs"
      : promo.categoryKey === "froid"
        ? "التبريد"
        : promo.categoryKey === "lavage"
          ? "الغسيل"
          : promo.categoryKey === "cuisson"
            ? "الطهي"
            : promo.categoryKey === "climatisation"
              ? "التكييف"
              : "التلفزيونات";

  return {
    ...promo,
    title: custom?.title?.trim() || custom?.name?.trim() || promo.title,
    description: custom?.description?.trim() || promo.description,
    categoryName: catName,
    stockLabel:
      locale === "en"
        ? promo.stockLabel === "En stock"
          ? "In stock"
          : promo.stockLabel
        : promo.stockLabel === "En stock"
          ? "متوفر"
          : promo.stockLabel,
  };
}

export function localizeWilaya(wilaya: string, locale: AppLocale): string {
  if (locale === "fr") return wilaya;
  return WILAYA_TRANSLATIONS[wilaya]?.[locale] ?? wilaya;
}

export function formatLocalizedPriceDA(
  amountDA: number,
  locale: AppLocale
): string {
  const formattedNum = new Intl.NumberFormat(
    locale === "ar" ? "fr-DZ" : LOCALE_METADATA[locale].intlNumberLocale,
    { maximumFractionDigits: 0 }
  ).format(Math.round(amountDA));
  const unit = locale === "ar" ? "دج" : locale === "en" ? "DZD" : "DA";
  return `${formattedNum} ${unit}`;
}

export function formatLocalizedEUR(amountEUR: number, locale: AppLocale): string {
  return new Intl.NumberFormat(
    locale === "ar" ? "en-US" : LOCALE_METADATA[locale].intlNumberLocale,
    {
      style: "currency",
      currency: "EUR",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }
  ).format(amountEUR);
}

export function formatLocalizedDate(
  iso: string,
  locale: AppLocale,
  includeTime = true
): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat(
    locale === "ar" ? "ar-DZ" : locale === "en" ? "en-GB" : "fr-FR",
    includeTime
      ? {
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }
      : {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }
  ).format(d);
}

export function getLocalizedPaymentMethodLabel(
  method: string | undefined,
  locale: AppLocale
): string {
  if (locale === "fr") {
    switch (method) {
      case "baridimob":
        return "BaridiMob / CCP";
      case "edahabia":
        return "Carte Edahabia";
      case "visa":
        return "Carte Visa (International • EUR)";
      case "paypal":
        return "PayPal (International • EUR)";
      case "cod":
        return "Espèces à la livraison (COD)";
      case "cod_cash":
        return "Espèces au livreur";
      case "cod_baridimob":
        return "BaridiMob devant le livreur";
      case "cod_edahabia":
        return "Edahabia devant le livreur";
      case "cod_visa":
        return "Carte Visa (Étranger • EUR)";
      case "cod_paypal":
        return "PayPal (Étranger • EUR)";
      default:
        return "Non précisé";
    }
  }
  if (locale === "en") {
    switch (method) {
      case "baridimob":
        return "BaridiMob / CCP";
      case "edahabia":
        return "Edahabia Card";
      case "visa":
        return "Visa Card (International • EUR)";
      case "paypal":
        return "PayPal (International • EUR)";
      case "cod":
        return "Cash on Delivery (COD)";
      case "cod_cash":
        return "Cash to courier";
      case "cod_baridimob":
        return "BaridiMob on delivery";
      case "cod_edahabia":
        return "Edahabia on delivery";
      case "cod_visa":
        return "Visa Card (Abroad • EUR)";
      case "cod_paypal":
        return "PayPal (Abroad • EUR)";
      default:
        return "Not specified";
    }
  }
  switch (method) {
    case "baridimob":
      return "بريدي موب / CCP";
    case "edahabia":
      return "البطاقة الذهبية";
    case "visa":
      return "بطاقة Visa (دولي • EUR)";
    case "paypal":
      return "PayPal (دولي • EUR)";
    case "cod":
      return "الدفع نقداً عند الاستلام";
    case "cod_cash":
      return "نقداً للموزع";
    case "cod_baridimob":
      return "بريدي موب عند التسليم";
    case "cod_edahabia":
      return "الذهبية عند التسليم";
    case "cod_visa":
      return "بطاقة Visa (من الخارج • EUR)";
    case "cod_paypal":
      return "PayPal (من الخارج • EUR)";
    default:
      return "غير محدد";
  }
}

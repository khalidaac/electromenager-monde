export interface LocalizedEntityContent {
  name?: string;
  title?: string;
  description?: string;
  tagline?: string;
  shortDescription?: string;
  highlights?: string[];
  specs?: Record<string, string>;
}

export type TranslationsMap = Partial<Record<"fr" | "en" | "ar", LocalizedEntityContent>>;

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  productCount: number;
  image: string;
  featured: boolean;
  translations?: TranslationsMap;
}

export interface Brand {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  productCount: number;
  featured: boolean;
  translations?: TranslationsMap;
}

export interface OfficialBrand {
  id: string;
  slug: string;
  wordmark: string;
  displayName: string;
  popularTitle?: string;
  popular?: boolean;
  officialBadge?: boolean;
  translations?: TranslationsMap;
  styleVariant:
    | "default"
    | "beko"
    | "bosch"
    | "candy"
    | "electrolux"
    | "hisense"
    | "lg"
    | "midea"
    | "moulinex"
    | "panasonic"
    | "philips"
    | "sharp"
    | "tcl"
    | "toshiba"
    | "whirlpool";
}

export type BrandOrigin = "local" | "imported";
export type WarrantyType = "local_24m" | "imported_24h";
export type WarrantyDurationUnit = "months" | "hours";

export type ProductBadge = "NOUVEAUTÉ" | "POPULAIRE" | "PROMO" | "MEILLEUR PRIX";

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  brandSlug: string;
  categorySlug: string;
  categoryName: string;
  priceDA: number;
  originalPriceDA?: number;
  monthlyPriceDA: number;
  discountPercent?: number;
  badge?: ProductBadge;
  badgeLabel?: string;
  rating: number;
  reviewCount: number;
  image: string;
  inStock: boolean;
  brandOrigin?: BrandOrigin;
  warrantyType?: WarrantyType;
  warrantyDuration?: number;
  warrantyUnit?: WarrantyDurationUnit;
  warrantyMonths: number;
  isPromo: boolean;
  highlights: string[];
  translations?: TranslationsMap;
}

export type PurchaseFormula = 1 | 2 | 3;

export interface CartItem {
  product: Product;
  quantity: number;
  formula: PurchaseFormula;
  selectedColor?: string;
}

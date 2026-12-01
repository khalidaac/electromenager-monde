export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  productCount: number;
  image: string;
  featured: boolean;
}

export interface Brand {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  productCount: number;
  featured: boolean;
}

export interface OfficialBrand {
  id: string;
  slug: string;
  wordmark: string;
  displayName: string;
  popularTitle?: string;
  popular?: boolean;
  officialBadge?: boolean;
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
  warrantyMonths: number;
  isPromo: boolean;
  highlights: string[];
}

export type PurchaseFormula = 1 | 2 | 3;

export interface CartItem {
  product: Product;
  quantity: number;
  formula: PurchaseFormula;
  selectedColor?: string;
}

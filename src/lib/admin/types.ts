import type {
  CartItem,
  Category,
  OfficialBrand,
  Product,
  PurchaseFormula,
} from "@/types/ecommerce";
import type { ConfirmedOrderRecord } from "@/data/orderConfirmation";
import type { PromoCategoryKey } from "@/data/promotions";

export type AdminOrderStatus =
  | "en_attente"
  | "confirmee"
  | "en_preparation"
  | "expediee"
  | "livree"
  | "annulee";

export type AdminPaymentStatus =
  | "en_attente"
  | "partiel"
  | "paye"
  | "rembourse";

export interface AdminOrderCustomer {
  fullName: string;
  phone: string;
  wilaya: string;
  commune: string;
  address: string;
  instructions: string;
}

export interface AdminOrder {
  id: string;
  reference: string;
  createdAtISO: string;
  updatedAtISO: string;
  status: AdminOrderStatus;
  paymentStatus: AdminPaymentStatus;
  formula: PurchaseFormula;
  customer: AdminOrderCustomer;
  items: CartItem[];
  totalDA: number;
  paidDA: number;
  remainingDA: number;
  currency?: "DZD" | "EUR";
  totalEUR?: number;
  cashPaymentMethod?: ConfirmedOrderRecord["cashPaymentMethod"];
  advancePaymentMethod?: ConfirmedOrderRecord["advancePaymentMethod"];
  balanceMethod?: ConfirmedOrderRecord["balanceMethod"];
  receiptFileName?: string | null;
  baridimobPayer?: ConfirmedOrderRecord["baridimobPayer"];
  edahabiaPayer?: ConfirmedOrderRecord["edahabiaPayer"];
  internationalPayer?: ConfirmedOrderRecord["internationalPayer"];
  baridimobRef?: string;
  dueDateLabel?: string;
  installmentMonths?: number;
  installmentPaidMonths?: number;
  notes?: string;
  isDemo: boolean;
  source: "demo" | "storefront" | "admin";
}

export interface AdminProduct extends Product {
  sku: string;
  stockQuantity: number;
  lowStockThreshold: number;
  colors: string[];
  gallery: string[];
  description: string;
  subCategorySlug?: string;
  updatedAtISO: string;
  isDemo?: boolean;
}

export interface AdminSubCategory {
  id: string;
  slug: string;
  name: string;
}

export interface AdminCategory extends Category {
  subCategories: AdminSubCategory[];
  active: boolean;
  updatedAtISO: string;
}

export interface AdminBrand extends OfficialBrand {
  tagline: string;
  description: string;
  logoUrl?: string;
  website?: string;
  active: boolean;
  featured: boolean;
  updatedAtISO: string;
}

export interface AdminPromotion {
  id: string;
  slug: string;
  title: string;
  brand: string;
  productId?: string;
  categoryKey: PromoCategoryKey;
  categoryName: string;
  originalPriceDA: number;
  promoPriceDA: number;
  discountPercent: number;
  code?: string;
  stockLabel: string;
  image: string;
  highlights: string[];
  startsAt: string;
  endsAt: string;
  active: boolean;
  isDemo?: boolean;
}

export interface AdminCustomer {
  id: string;
  fullName: string;
  phone: string;
  wilaya: string;
  commune: string;
  address: string;
  notes?: string;
  createdAtISO: string;
  isDemo?: boolean;
}

export interface AdminSettings {
  storeName: string;
  legalName: string;
  slogan: string;
  email: string;
  phone: string;
  whatsappDisplay: string;
  whatsappHref: string;
  address: string;
  baridimobRip: string;
  baridimobCle: string;
  baridimobHolder: string;
  baridimobInstitution: string;
  defaultWarrantyMonths: number;
  advanceThresholdDA: number;
  advanceRatePercent: number;
  installmentDefaultMonths: number;
  lowStockDefaultThreshold: number;
  deliveryDelayText: string;
  enableCashFormula: boolean;
  enableAdvanceFormula: boolean;
  enableFaciliteFormula: boolean;
  currencyLabel: string;
}

export interface AdminSession {
  id: string;
  email: string;
  name: string;
  role: "Super Administrateur" | "Gestionnaire";
  loggedInAtISO: string;
  provider: "demo" | "supabase";
}

export interface AdminNotification {
  id: string;
  title: string;
  description: string;
  severity: "info" | "warning" | "danger" | "success";
  href: string;
  createdAtISO: string;
}

export interface AdminDatabaseSnapshot {
  version: number;
  orders: AdminOrder[];
  products: AdminProduct[];
  categories: AdminCategory[];
  brands: AdminBrand[];
  promotions: AdminPromotion[];
  customers: AdminCustomer[];
  settings: AdminSettings;
  updatedAtISO: string;
}

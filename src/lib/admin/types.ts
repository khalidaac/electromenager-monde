import type {
  BrandOrigin,
  CartItem,
  Category,
  OfficialBrand,
  Product,
  PurchaseFormula,
  TranslationsMap,
  WarrantyDurationUnit,
  WarrantyType,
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
  email?: string;
  wilaya: string;
  commune: string;
  address: string;
  instructions: string;
}

export interface OrderStatusHistoryEntry {
  id: string;
  orderId: string;
  previousStatus?: AdminOrderStatus;
  newStatus: AdminOrderStatus;
  note?: string;
  changedBy?: string;
  changedAtISO: string;
}

export interface AdminPaymentRecord {
  id: string;
  orderId: string;
  amountDA: number;
  amountEUR?: number;
  currency: "DZD" | "EUR";
  paymentMethod:
    | "cod"
    | "baridimob"
    | "ccp"
    | "edahabia"
    | "visa"
    | "paypal"
    | "card"
    | "store";
  transactionRef?: string;
  receiptFileName?: string | null;
  status: "en_attente" | "confirme" | "refuse" | "rembourse";
  paidAtISO: string;
  notes?: string;
  createdAtISO: string;
}

export interface StockMovementRecord {
  id: string;
  productId: string;
  orderId?: string;
  movementType: "entree" | "sortie" | "ajustement" | "reservation" | "annulation";
  quantityDelta: number;
  previousQuantity: number;
  newQuantity: number;
  reason?: string;
  createdAtISO: string;
}

export interface AdminOrder {
  id: string;
  reference: string;
  customerId?: string;
  userId?: string;
  createdAtISO: string;
  updatedAtISO: string;
  status: AdminOrderStatus;
  paymentStatus: AdminPaymentStatus;
  formula: PurchaseFormula;
  customer: AdminOrderCustomer;
  items: CartItem[];
  subtotalDA?: number;
  shippingFeeDA?: number;
  totalDA: number;
  paidDA: number;
  remainingDA: number;
  declaredAdvanceDA?: number;
  currency?: "DZD" | "EUR";
  totalEUR?: number;
  advanceEUR?: number;
  restEUR?: number;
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
  preferredInstallmentChannel?: ConfirmedOrderRecord["preferredInstallmentChannel"];
  statusHistory?: OrderStatusHistoryEntry[];
  payments?: AdminPaymentRecord[];
  notes?: string;
  deletedAt?: string | null;
  isDemo: boolean;
  source: "demo" | "storefront" | "admin";
}

export interface AdminProduct extends Product {
  sku: string;
  stockQuantity: number;
  lowStockThreshold: number;
  colors: string[];
  gallery: string[];
  shortDescription?: string;
  description: string;
  specs?: Record<string, string>;
  priceEUR?: number;
  subCategorySlug?: string;
  featured?: boolean;
  active?: boolean;
  createdAtISO?: string;
  updatedAtISO: string;
  deletedAt?: string | null;
  isDemo?: boolean;
}

export interface AdminSubCategory {
  id: string;
  slug: string;
  name: string;
}

export interface AdminCategory extends Category {
  subCategories: AdminSubCategory[];
  displayOrder?: number;
  active: boolean;
  createdAtISO?: string;
  updatedAtISO: string;
  deletedAt?: string | null;
}

export interface AdminBrand extends OfficialBrand {
  tagline: string;
  description: string;
  brandOrigin?: BrandOrigin;
  warrantyType?: WarrantyType;
  warrantyDuration?: number;
  warrantyUnit?: WarrantyDurationUnit;
  warrantyMonths?: number;
  categorySlugs?: string[];
  logoUrl?: string;
  website?: string;
  active: boolean;
  featured: boolean;
  createdAtISO?: string;
  updatedAtISO: string;
  deletedAt?: string | null;
}

export interface AdminPromotion {
  id: string;
  slug: string;
  title: string;
  description?: string;
  brand: string;
  productId?: string;
  productIds?: string[];
  categoryKey: PromoCategoryKey;
  categoryName: string;
  discountType?: "percentage" | "fixed_amount";
  discountValue?: number;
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
  translations?: TranslationsMap;
  createdAtISO?: string;
  updatedAtISO?: string;
  deletedAt?: string | null;
  isDemo?: boolean;
}

export interface AdminCustomer {
  id: string;
  authUserId?: string;
  fullName: string;
  phone: string;
  email?: string;
  wilaya: string;
  commune: string;
  address: string;
  notes?: string;
  createdAtISO: string;
  updatedAtISO?: string;
  deletedAt?: string | null;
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
  googleMapsUrl?: string;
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

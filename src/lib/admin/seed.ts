import { ALL_BRANDS, ALL_CATEGORIES, BRANDS } from "@/data/catalog";
import { getAllSearchableProducts, getProductColorOptions } from "@/data/productDetails";
import { PROMO_ITEMS } from "@/data/promotions";
import { buildDefaultWarrantyFields, resolveProductWarranty } from "@/data/warranty";
import { BARIDIMOB_OFFICIAL_ACCOUNT, STORE_LOCATION } from "@/data/wilayas";
import type {
  AdminBrand,
  AdminCategory,
  AdminCustomer,
  AdminDatabaseSnapshot,
  AdminOrder,
  AdminProduct,
  AdminPromotion,
  AdminSettings,
} from "./types";

const BASE_TIMESTAMP = "2026-11-26T10:00:00.000Z";

export const DEFAULT_ADMIN_SETTINGS: AdminSettings = {
  storeName: "Électroménager Monde",
  legalName: BARIDIMOB_OFFICIAL_ACCOUNT.holder,
  slogan: "La qualité au meilleur prix en Algérie",
  email: "electromenagermonde@gmail.com",
  phone: "0793 72 26 48",
  whatsappDisplay: BARIDIMOB_OFFICIAL_ACCOUNT.whatsappDisplay,
  whatsappHref: BARIDIMOB_OFFICIAL_ACCOUNT.whatsappHref,
  address: "Route L'Azizi, Makhloufe, Bouzred, Hocine, N 22 El kahnar, ANNABA",
  googleMapsUrl: STORE_LOCATION.googleMapsUrl,
  baridimobRip: BARIDIMOB_OFFICIAL_ACCOUNT.rip,
  baridimobCle: BARIDIMOB_OFFICIAL_ACCOUNT.cle,
  baridimobHolder: BARIDIMOB_OFFICIAL_ACCOUNT.holder,
  baridimobInstitution: BARIDIMOB_OFFICIAL_ACCOUNT.institution,
  defaultWarrantyMonths: 24,
  advanceThresholdDA: 25000,
  advanceRatePercent: 25,
  installmentDefaultMonths: 3,
  lowStockDefaultThreshold: 4,
  deliveryDelayText: "24h à 48h partout en Algérie (58 Wilayas)",
  enableCashFormula: true,
  enableAdvanceFormula: true,
  enableFaciliteFormula: true,
  currencyLabel: "DA",
};

const SUBCATEGORIES_BY_CATEGORY: Record<string, { slug: string; name: string }[]> = {
  refrigerateurs: [
    { slug: "combines", name: "Réfrigérateurs combinés" },
    { slug: "americains", name: "Réfrigérateurs américains" },
    { slug: "deux-portes", name: "Deux portes" },
    { slug: "mini", name: "Mini réfrigérateurs" },
    { slug: "congelateurs", name: "Congélateurs" },
  ],
  televiseurs: [
    { slug: "oled", name: "TV OLED" },
    { slug: "qled", name: "TV QLED" },
    { slug: "4k-uhd", name: "Smart TV 4K UHD" },
  ],
  "machines-a-laver": [
    { slug: "frontales", name: "Hublot frontales" },
    { slug: "lavantes-sechantes", name: "Lavantes-séchantes" },
    { slug: "top", name: "Ouverture dessus" },
  ],
  climatiseurs: [
    { slug: "12000-btu", name: "Split 12 000 BTU" },
    { slug: "18000-btu", name: "Split 18 000 BTU" },
    { slug: "24000-btu", name: "Split 24 000 BTU" },
  ],
  telephones: [
    { slug: "apple", name: "Apple iPhone" },
    { slug: "samsung-galaxy", name: "Samsung Galaxy" },
    { slug: "xiaomi", name: "Xiaomi & Redmi" },
  ],
};

function buildInitialProducts(): AdminProduct[] {
  const catalogProducts = getAllSearchableProducts();
  return catalogProducts.map((p, index) => {
    const colorOptions = getProductColorOptions(p.categorySlug, p.name);
    // Quelques niveaux de stock réalistes pour démontrer les alertes dans Stocks
    const stockPattern = [14, 9, 3, 18, 0, 7, 2, 12, 6, 15, 4, 11, 20, 3, 8, 5];
    const stockQuantity = stockPattern[index % stockPattern.length];
    const warranty = resolveProductWarranty(p);
    return {
      ...p,
      inStock: stockQuantity > 0,
      sku: `EM-${p.brandSlug.slice(0, 3).toUpperCase()}-${String(index + 101)}`,
      stockQuantity,
      lowStockThreshold: 4,
      colors: colorOptions.map((c) => c.name),
      gallery: [p.image],
      brandOrigin: warranty.origin,
      warrantyType: warranty.warrantyType,
      warrantyDuration: warranty.duration,
      warrantyUnit: warranty.unit,
      warrantyMonths: warranty.warrantyMonthsCompat,
      description: `${p.name} — Produit authentique ${p.brand} (${warranty.ruleLabel}), livraison sécurisée dans les 58 wilayas d'Algérie.`,
      updatedAtISO: BASE_TIMESTAMP,
      isDemo: false,
    };
  });
}

function buildInitialCategories(): AdminCategory[] {
  return ALL_CATEGORIES.map((cat) => ({
    ...cat,
    subCategories: (SUBCATEGORIES_BY_CATEGORY[cat.slug] ?? [
      { slug: "populaire", name: "Les plus demandés" },
      { slug: "premium", name: "Gamme Pro / Inverter" },
    ]).map((sub, idx) => ({
      id: `${cat.slug}-sub-${idx + 1}`,
      slug: sub.slug,
      name: sub.name,
    })),
    active: true,
    updatedAtISO: BASE_TIMESTAMP,
  }));
}

function buildInitialBrands(products: AdminProduct[]): AdminBrand[] {
  return ALL_BRANDS.map((brand) => {
    const featured = BRANDS.find((b) => b.slug === brand.slug);
    const categorySlugs = Array.from(
      new Set(products.filter((p) => p.brandSlug === brand.slug).map((p) => p.categorySlug))
    );
    const warrantyFields = buildDefaultWarrantyFields(brand.slug);
    return {
      ...brand,
      tagline: featured?.tagline ?? "Électroménager officiel certifié",
      description: `Distributeur ${brand.displayName} en Algérie : appareils neufs scellés (${resolveProductWarranty(brand.slug).ruleLabel}).`,
      ...warrantyFields,
      categorySlugs,
      active: true,
      featured: Boolean(featured || brand.popular),
      updatedAtISO: BASE_TIMESTAMP,
    };
  });
}

function buildInitialPromotions(products: AdminProduct[]): AdminPromotion[] {
  return PROMO_ITEMS.map((item, idx) => {
    const linked = products.find(
      (p) =>
        p.brandSlug === item.brand.toLowerCase() &&
        p.categorySlug === item.categoryName.toLowerCase()
    );
    return {
      id: item.id,
      slug: item.slug,
      title: item.name,
      brand: item.brand,
      productId: linked?.id,
      categoryKey: item.categoryKey,
      categoryName: item.categoryName,
      originalPriceDA: item.originalPriceDA,
      promoPriceDA: item.promoPriceDA,
      discountPercent: item.discountPercent,
      code: idx < 3 ? `PROMO${item.discountPercent}` : undefined,
      stockLabel: item.stockLabel,
      image: item.image,
      highlights: item.highlights,
      startsAt: "2026-11-01",
      endsAt: "2026-12-31",
      active: true,
      isDemo: false,
    };
  });
}

/**
 * Commandes de démonstration clairement identifiées (isDemo: true).
 * Aucune vraie commande client n'est inventée : un badge "DÉMO" est affiché dans le back-office.
 */
function buildDemoOrders(products: AdminProduct[]): AdminOrder[] {
  const findProd = (id: string, fallbackIdx: number) =>
    products.find((p) => p.id === id) ?? products[fallbackIdx] ?? products[0];

  const p1 = findProd("prod-samsung-fridge-580", 0);
  const p2 = findProd("prod-lg-oled-65", 1);
  const p3 = findProd("prod-hisense-ac-18000", 2);
  const p4 = findProd("prod-bosch-washer-9kg", 4);
  const p5 = findProd("prod-samsung-s24-ultra", 12);
  const p6 = findProd("prod-philips-airfryer-xxl", 5);

  return [
    {
      id: "demo-ord-01",
      reference: "EM-DEMO-2611-01",
      createdAtISO: "2026-11-26T09:15:00.000Z",
      updatedAtISO: "2026-11-26T09:15:00.000Z",
      status: "en_attente",
      paymentStatus: "partiel",
      formula: 2,
      customer: {
        fullName: "Yacine Benali",
        phone: "0550 12 34 56",
        wilaya: "16 - Alger (Stock Central)",
        commune: "Hydra",
        address: "Rue des Frères Bouadou, N°14",
        instructions: "Appeler 30 min avant passage",
      },
      items: [
        {
          product: p1,
          quantity: 1,
          formula: 2,
          selectedColor: "Inox Brossé",
        },
      ],
      totalDA: p1.priceDA,
      paidDA: 25000,
      remainingDA: Math.max(0, p1.priceDA - 25000),
      balanceMethod: "cod_cash",
      baridimobRef: "BM-DEMO-88412",
      baridimobPayer: {
        senderRip: "00799999000044556612",
        senderAccountName: "Yacine Benali",
        senderPhone: "0550123456",
        transactionRef: "BM-DEMO-88412",
      },
      notes: "Commande de démonstration — Formule 2 (Avance BaridiMob 25 000 DA).",
      isDemo: true,
      source: "demo",
    },
    {
      id: "demo-ord-02",
      reference: "EM-DEMO-2611-02",
      createdAtISO: "2026-11-25T15:40:00.000Z",
      updatedAtISO: "2026-11-26T08:10:00.000Z",
      status: "confirmee",
      paymentStatus: "en_attente",
      formula: 1,
      cashPaymentMethod: "cod",
      customer: {
        fullName: "Amira Khelifi",
        phone: "0661 45 78 90",
        wilaya: "31 - Oran",
        commune: "Bir El Djir",
        address: "Cité Akid Lotfi, Résidence Les Palmiers",
        instructions: "Livraison en fin d'après-midi",
      },
      items: [
        {
          product: p3,
          quantity: 1,
          formula: 1,
          selectedColor: "Blanc Pur",
        },
        {
          product: p6,
          quantity: 1,
          formula: 1,
          selectedColor: "Noir Mat",
        },
      ],
      totalDA: p3.priceDA + p6.priceDA,
      paidDA: 0,
      remainingDA: p3.priceDA + p6.priceDA,
      notes: "Commande de démonstration — Formule 1 (Paiement à la livraison COD).",
      isDemo: true,
      source: "demo",
    },
    {
      id: "demo-ord-03",
      reference: "EM-DEMO-2611-03",
      createdAtISO: "2026-11-24T11:20:00.000Z",
      updatedAtISO: "2026-11-25T14:00:00.000Z",
      status: "en_preparation",
      paymentStatus: "partiel",
      formula: 3,
      dueDateLabel: "22 février 2027",
      installmentMonths: 3,
      installmentPaidMonths: 1,
      customer: {
        fullName: "Sofiane Mansouri",
        phone: "0770 89 12 34",
        wilaya: "25 - Constantine",
        commune: "El Khroub",
        address: "Nouvelle Ville Ali Mendjeli UV 07",
        instructions: "Vérification dossier WhatsApp effectuée",
      },
      items: [
        {
          product: p2,
          quantity: 1,
          formula: 3,
          selectedColor: "Noir Titane",
        },
      ],
      totalDA: p2.priceDA,
      paidDA: Math.round(p2.priceDA / 3),
      remainingDA: p2.priceDA - Math.round(p2.priceDA / 3),
      notes: "Commande de démonstration — Formule 3 (Facilité 3 mois 0 % intérêt).",
      isDemo: true,
      source: "demo",
    },
    {
      id: "demo-ord-04",
      reference: "EM-DEMO-2611-04",
      createdAtISO: "2026-11-22T17:05:00.000Z",
      updatedAtISO: "2026-11-25T09:30:00.000Z",
      status: "livree",
      paymentStatus: "paye",
      formula: 1,
      cashPaymentMethod: "baridimob",
      baridimobRef: "BM-DEMO-77109",
      baridimobPayer: {
        senderRip: "00799999000099887733",
        senderAccountName: "Nabil Bouzid",
        senderPhone: "0552334455",
        transactionRef: "BM-DEMO-77109",
      },
      customer: {
        fullName: "Nabil Bouzid",
        phone: "0552 33 44 55",
        wilaya: "23 - Annaba",
        commune: "Annaba Centre",
        address: "Boulevard Victor Hugo, Immeuble B",
        instructions: "Retrait / livraison express locale",
      },
      items: [
        {
          product: p4,
          quantity: 1,
          formula: 1,
          selectedColor: "Blanc Laqué",
        },
      ],
      totalDA: p4.priceDA,
      paidDA: p4.priceDA,
      remainingDA: 0,
      notes: "Commande de démonstration — Cash BaridiMob intégral validé.",
      isDemo: true,
      source: "demo",
    },
    {
      id: "demo-ord-05",
      reference: "EM-DEMO-2611-05",
      createdAtISO: "2026-11-20T13:15:00.000Z",
      updatedAtISO: "2026-11-23T16:45:00.000Z",
      status: "expediee",
      paymentStatus: "partiel",
      formula: 2,
      balanceMethod: "cod_baridimob",
      baridimobRef: "BM-DEMO-65421",
      customer: {
        fullName: "Lina Haddad",
        phone: "0791 22 66 88",
        wilaya: "19 - Sétif",
        commune: "Sétif",
        address: "Quartier El Hidhab, Rue 12",
        instructions: "Contacter avant expédition",
      },
      items: [
        {
          product: p5,
          quantity: 1,
          formula: 2,
          selectedColor: "Titane Noir",
        },
      ],
      totalDA: p5.priceDA,
      paidDA: 25000,
      remainingDA: Math.max(0, p5.priceDA - 25000),
      notes: "Commande de démonstration — Smartphone livré avec avance.",
      isDemo: true,
      source: "demo",
    },
  ];
}

function buildDemoCustomers(orders: AdminOrder[]): AdminCustomer[] {
  const byPhone = new Map<string, AdminCustomer>();
  for (const order of orders) {
    const key = order.customer.phone.replace(/\s+/g, "");
    if (byPhone.has(key)) continue;
    byPhone.set(key, {
      id: `cust-${key}`,
      fullName: order.customer.fullName,
      phone: order.customer.phone,
      wilaya: order.customer.wilaya,
      commune: order.customer.commune,
      address: order.customer.address,
      notes: order.isDemo ? "Profil issu des commandes de démonstration" : undefined,
      createdAtISO: order.createdAtISO,
      isDemo: order.isDemo,
    });
  }
  return Array.from(byPhone.values());
}

export function createEmptyAdminSnapshot(): AdminDatabaseSnapshot {
  return {
    version: 2,
    orders: [],
    products: [],
    categories: [],
    brands: [],
    promotions: [],
    customers: [],
    settings: DEFAULT_ADMIN_SETTINGS,
    updatedAtISO: new Date().toISOString(),
  };
}

export function createInitialAdminSnapshot(): AdminDatabaseSnapshot {
  const products = buildInitialProducts();
  const categories = buildInitialCategories();
  const brands = buildInitialBrands(products);
  const promotions = buildInitialPromotions(products);
  const orders = buildDemoOrders(products);
  const customers = buildDemoCustomers(orders);

  return {
    version: 1,
    orders,
    products,
    categories,
    brands,
    promotions,
    customers,
    settings: DEFAULT_ADMIN_SETTINGS,
    updatedAtISO: new Date().toISOString(),
  };
}

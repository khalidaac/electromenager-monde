import type { Product } from "@/types/ecommerce";
import { PRODUCTS } from "./catalog";
import { getAllListingCategorySlugs, getCategoryListingData } from "./categoryListings";
import { getBrandDetailConfig } from "./brandDetails";
import { ALL_BRANDS } from "./catalog";
import { PHONE_BRANDS } from "./phoneBrands";
import { getSmartphoneBrandPageData } from "./phoneBrandCatalog";
import { PROMO_ITEMS, promoToStoreProduct } from "./promotions";
import {
  buildDefaultWarrantyFields,
  resolveProductWarranty,
  type ResolvedProductWarranty,
} from "./warranty";

export interface ProductGalleryImage {
  src: string;
  label: string;
}

export interface ProductSpecCard {
  categoryLabel: string;
  headline: string;
  rows: { label: string; value: string; highlight?: boolean }[];
  iconKey: "volume" | "motor" | "perf" | "size" | "design" | "climate";
}

export interface SimilarProductCard {
  slug: string;
  brand: string;
  name: string;
  tags: string[];
  cashPriceDA: number;
  installmentPriceDA: number;
  monthlyDA: number;
  image: string;
}

export interface ProductDetailData {
  slug: string;
  id: string;
  brand: string;
  brandTag: string;
  name: string;
  reference: string;
  categorySlug: string;
  categoryName: string;
  rating: number;
  reviewCount: number;
  cashPriceDA: number;
  originalPriceDA?: number;
  advanceDepositDA: number;
  installmentMonths: [number, number, number];
  deliveryBadge: string;
  warrantyBadge: string;
  techBadge: string;
  description: string;
  gallery: ProductGalleryImage[];
  specs: ProductSpecCard[];
  similarProducts: SimilarProductCard[];
  storeProduct: Product;
}

export function formatSpacedDA(amount: number): string {
  return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

export interface ProductColorOption {
  name: string;
  hex: string;
}

export function getProductColorOptions(
  categorySlug: string,
  productName = ""
): ProductColorOption[] {
  const lowerName = productName.toLowerCase();
  if (
    categorySlug === "telephones" ||
    /iphone|galaxy|xiaomi|redmi|oppo|realme|honor|huawei/.test(lowerName)
  ) {
    return [
      { name: "Titane Noir", hex: "#1E2024" },
      { name: "Titane Naturel", hex: "#9A958E" },
      { name: "Bleu Nuit", hex: "#1E3A5F" },
      { name: "Argent / Blanc", hex: "#E5E7EB" },
    ];
  }

  if (categorySlug === "televiseurs") {
    return [
      { name: "Noir Titane", hex: "#18181B" },
      { name: "Gris Anthracite", hex: "#374151" },
      { name: "Argent Cadre Fin", hex: "#CBD5E1" },
    ];
  }

  if (
    [
      "refrigerateurs",
      "congelateurs",
      "machines-a-laver",
      "lave-vaisselle",
      "cuisinieres",
    ].includes(categorySlug)
  ) {
    return [
      { name: "Inox Brossé", hex: "#B6BDC6" },
      { name: "Noir Mat", hex: "#1E2024" },
      { name: "Gris Silver", hex: "#9CA3AF" },
      { name: "Blanc Pur", hex: "#F8FAFC" },
    ];
  }

  return [
    { name: "Noir Mat", hex: "#1E2024" },
    { name: "Blanc Pur", hex: "#F8FAFC" },
    { name: "Inox / Argent", hex: "#B6BDC6" },
    { name: "Gris Anthracite", hex: "#3F4652" },
  ];
}

const FLAGSHIP_SAMSUNG_FRIDGE: ProductDetailData = {
  slug: "ref-samsung-spacemax-580",
  id: "ref-samsung-spacemax-580",
  brand: "SAMSUNG",
  brandTag: "SAMSUNG • Modèle Alger 2025",
  name: "Réfrigérateur Multi-Portes Samsung SpaceMax™ 580L NoFrost Inverter",
  reference: "Réf : RF59A70T0S9/DZ",
  categorySlug: "refrigerateurs",
  categoryName: "Réfrigérateurs",
  rating: 4.9,
  reviewCount: 124,
  cashPriceDA: 185000,
  advanceDepositDA: 25000,
  installmentMonths: [100000, 50000, 35000],
  deliveryBadge: "LIVRAISON 58 WILAYAS",
  warrantyBadge: "Garantie 24 mois",
  techBadge: "SpaceMax™ 580L • Twin Cooling Plus",
  description:
    "Découvrez le Samsung SpaceMax™ offrant 580 litres de capacité dans des dimensions standards grâce à ses parois ultra-fines hautement isolantes. Sa Technologie Twin Cooling Plus™ garantit une fraîcheur optimale sans mélange d'odeurs et son compresseur Digital Inverter silencieux et économique.",
  gallery: [
    { src: "https://ik.imagekit.io/vcnui50e1l/images/cat-fridge.png", label: "Vue de face" },
    { src: "https://ik.imagekit.io/vcnui50e1l/images/hero-kitchen.png", label: "Intérieur SpaceMax" },
    { src: "https://ik.imagekit.io/vcnui50e1l/images/cat-freezer.png", label: "Profil & Fiche" },
    { src: "https://ik.imagekit.io/vcnui50e1l/images/cat-fridge.png", label: "Contrôle Digital" },
  ],
  specs: [
    {
      categoryLabel: "VOLUME UTILE",
      headline: "580 Litres Bruts",
      iconKey: "volume",
      rows: [
        { label: "Compartiment Réfrigérateur :", value: "380 Litres" },
        { label: "Compartiment Congélateur :", value: "200 Litres" },
        { label: "Technologie de paroi :", value: "SpaceMax™ Ultra-Fine", highlight: true },
      ],
    },
    {
      categoryLabel: "MOTORISATION & FROID",
      headline: "Twin Cooling Plus™",
      iconKey: "motor",
      rows: [
        { label: "Type de refroidissement :", value: "NoFrost Ventilé Intégral" },
        { label: "Compresseur :", value: "Digital Inverter (10 ans garantie)" },
        { label: "Circuits indépendants :", value: "Zéro mélange d'odeurs", highlight: true },
      ],
    },
    {
      categoryLabel: "PERFORMANCE",
      headline: "38 dB (Silence Absolu)",
      iconKey: "perf",
      rows: [
        { label: "Classe énergétique :", value: "A++ (Économie 40%)", highlight: true },
        { label: "Consommation annuelle :", value: "245 kWh / an" },
        { label: "Gaz réfrigérant :", value: "R600a écologique" },
      ],
    },
    {
      categoryLabel: "ENCOMBREMENT",
      headline: "H 182 x L 83.3 x P 74.7 cm",
      iconKey: "size",
      rows: [
        { label: "Hauteur totale :", value: "182.0 cm" },
        { label: "Largeur façade :", value: "83.3 cm" },
        { label: "Profondeur hors poignées :", value: "74.7 cm" },
      ],
    },
    {
      categoryLabel: "DESIGN & MATÉRIAUX",
      headline: "Inox Premium Anti-traces",
      iconKey: "design",
      rows: [
        { label: "Finition :", value: "Inox brossé poignées intégrées" },
        { label: "Éclairage intérieur :", value: "LED double plafond basse conso" },
        { label: "Distributeur interne :", value: "Eau fraîche & Glaçons rapides", highlight: true },
      ],
    },
    {
      categoryLabel: "ADAPTATION CLIMAT ALGÉRIE",
      headline: "Classe SN-T Tropicalisée",
      iconKey: "climate",
      rows: [
        { label: "Plage température ambiante :", value: "+10°C jusqu'à +43°C (Grand Sud)" },
        { label: "Tolérance électrique :", value: "Multi-Tension (190V - 270V)" },
        { label: "Autonomie coupure :", value: "18 heures de maintien à froid", highlight: true },
      ],
    },
  ],
  similarProducts: [
    {
      slug: "ref-lg-instaview-601",
      brand: "LG ELECTRONICS",
      name: "LG InstaView™ Door-in-Door 601L | Inox Graphite",
      tags: ["601 L", "NoFrost", "Linear Inverter"],
      cashPriceDA: 210000,
      installmentPriceDA: 262500,
      monthlyDA: 21875,
      image: "https://ik.imagekit.io/vcnui50e1l/images/hero-kitchen.png",
    },
    {
      slug: "ref-bosch-vitafresh-505",
      brand: "BOSCH",
      name: "Bosch Série 6 Combiné NoFrost 505L | Inox EasyClean",
      tags: ["505 L", "MultiAirflow", "VitaFresh"],
      cashPriceDA: 128000,
      installmentPriceDA: 160000,
      monthlyDA: 13333,
      image: "https://ik.imagekit.io/vcnui50e1l/images/cat-freezer.png",
    },
    {
      slug: "ref-beko-harvestfresh-450",
      brand: "BEKO",
      name: "Beko HarvestFresh Combiné 450L | Argent Inox",
      tags: ["450 L", "NoFrost", "HarvestFresh"],
      cashPriceDA: 89000,
      installmentPriceDA: 111250,
      monthlyDA: 9270,
      image: "https://ik.imagekit.io/vcnui50e1l/images/cat-fridge.png",
    },
    {
      slug: "ref-whirlpool-6sense-480",
      brand: "WHIRLPOOL",
      name: "Whirlpool Double Portes 6th Sense 480L | Silver Métal",
      tags: ["480 L", "6th Sense", "Total NoFrost"],
      cashPriceDA: 132000,
      installmentPriceDA: 165000,
      monthlyDA: 13750,
      image: "https://ik.imagekit.io/vcnui50e1l/images/hero-kitchen.png",
    },
  ],
  storeProduct: {
    id: "ref-samsung-spacemax-580",
    slug: "ref-samsung-spacemax-580",
    name: "Réfrigérateur Multi-Portes Samsung SpaceMax™ 580L NoFrost Inverter",
    brand: "SAMSUNG",
    brandSlug: "samsung",
    categorySlug: "refrigerateurs",
    categoryName: "Réfrigérateurs",
    priceDA: 185000,
    monthlyPriceDA: 15416,
    rating: 4.9,
    reviewCount: 124,
    image: "https://ik.imagekit.io/vcnui50e1l/images/cat-fridge.png",
    inStock: true,
    brandOrigin: "local",
    warrantyType: "local_24m",
    warrantyDuration: 24,
    warrantyUnit: "months",
    warrantyMonths: 24,
    isPromo: false,
    highlights: ["580 Litres", "Twin Cooling Plus", "Digital Inverter"],
  },
};

function buildGenericSpecs(
  categoryName: string,
  brand: string,
  highlights: string[],
  warrantyInfo: ResolvedProductWarranty
): ProductSpecCard[] {
  return [
    {
      categoryLabel: "IDENTIFICATION",
      headline: `${brand} Certifié`,
      iconKey: "volume",
      rows: [
        { label: "Univers :", value: categoryName },
        { label: "Point fort 1 :", value: highlights[0] || "Haute performance", highlight: true },
        { label: "Point fort 2 :", value: highlights[1] || "Faible consommation" },
      ],
    },
    {
      categoryLabel: "TECHNOLOGIE",
      headline: highlights[2] || "Inverter Haute Efficacité",
      iconKey: "motor",
      rows: [
        { label: "État :", value: "100 % Neuf & Scellé" },
        { label: "Origine :", value: warrantyInfo.originLabel, highlight: true },
        { label: "Fiabilité :", value: "Composants longue durée" },
      ],
    },
    {
      categoryLabel: "RENDEMENT ÉNERGÉTIQUE",
      headline: "Classe Éco Optimisée",
      iconKey: "perf",
      rows: [
        { label: "Efficacité :", value: "Basse consommation électrique", highlight: true },
        { label: "Niveau sonore :", value: "Fonctionnement silencieux" },
        { label: "Conformité :", value: "Normes CE / Algérie" },
      ],
    },
    {
      categoryLabel: "GARANTIE & SAV",
      headline: warrantyInfo.badgeLabel,
      iconKey: "size",
      rows: [
        {
          label: "Condition :",
          value: warrantyInfo.ruleLabel,
          highlight: true,
        },
        {
          label: warrantyInfo.isLocal ? "Prise en charge :" : "Vérification :",
          value: warrantyInfo.isLocal
            ? "Ateliers agréés officiels (58 Wilayas)"
            : "24h après réception pour vérifier la marche",
        },
        { label: "Facture :", value: "Officielle TTC fournie" },
      ],
    },
    {
      categoryLabel: "LIVRAISON & RETRAIT",
      headline: "Expédition 24h - 48h",
      iconKey: "design",
      rows: [
        { label: "Contrôle :", value: "Déballage avant paiement", highlight: true },
        { label: "Couverture :", value: "Domicile ou Point Relais" },
        { label: "Points de retrait :", value: "Retrait direct disponible" },
      ],
    },
    {
      categoryLabel: "ADAPTATION RÉSEAU DZ",
      headline: "Protection & Stabilité",
      iconKey: "climate",
      rows: [
        { label: "Alimentation :", value: "220-240V • 50Hz Algérie" },
        { label: "Climat :", value: "Adapté températures locales", highlight: true },
        { label: "Assistance :", value: "Conseiller dédié 6j/7" },
      ],
    },
  ];
}

function collectAllProductEntries(): ProductDetailData[] {
  const map = new Map<string, ProductDetailData>();
  map.set(FLAGSHIP_SAMSUNG_FRIDGE.slug, FLAGSHIP_SAMSUNG_FRIDGE);
  map.set("sam-fridge-580", FLAGSHIP_SAMSUNG_FRIDGE);
  map.set("prod-samsung-fridge-580", FLAGSHIP_SAMSUNG_FRIDGE);
  map.set("refrigerateur-samsung-multi-portes-no-frost-580l", FLAGSHIP_SAMSUNG_FRIDGE);

  const registerItem = (p: Product, extraTags?: string[]) => {
    const keys = Array.from(new Set([p.slug, p.id]));
    const deposit = Math.max(10000, Math.round((p.priceDA * 0.15) / 1000) * 1000);
    const first = Math.round((p.priceDA * 0.5) / 500) * 500;
    const second = Math.round((p.priceDA * 0.3) / 500) * 500;
    const third = Math.max(0, p.priceDA - first - second);

    const similar = PRODUCTS.filter((other) => other.id !== p.id)
      .slice(0, 4)
      .map((other) => ({
        slug: other.slug,
        brand: other.brand.toUpperCase(),
        name: other.name,
        tags: other.highlights.slice(0, 3),
        cashPriceDA: other.priceDA,
        installmentPriceDA: Math.round(other.priceDA * 1.25),
        monthlyDA: Math.round((other.priceDA * 1.25) / 12),
        image: other.image,
      }));

    const wInfo = resolveProductWarranty(p);

    const detail: ProductDetailData = {
      slug: p.slug,
      id: p.id,
      brand: p.brand.toUpperCase(),
      brandTag: `${p.brand.toUpperCase()} • ${wInfo.originLabel}`,
      name: p.name,
      reference: `Réf : ${p.id.toUpperCase().slice(0, 14)}`,
      categorySlug: p.categorySlug,
      categoryName: p.categoryName,
      rating: p.rating,
      reviewCount: p.reviewCount,
      cashPriceDA: p.priceDA,
      originalPriceDA: p.originalPriceDA,
      advanceDepositDA: deposit,
      installmentMonths: [first, second, third],
      deliveryBadge: "LIVRAISON 58 WILAYAS",
      warrantyBadge: wInfo.badgeLabel,
      techBadge: (extraTags ?? p.highlights).slice(0, 2).join(" • ") || p.categoryName,
      description: `${p.name} de la marque ${p.brand}. Appareil 100 % neuf et scellé d'usine — ${wInfo.explanation} Livraison sécurisée dans les 58 wilayas d'Algérie.`,
      gallery: [
        { src: p.image, label: "Vue principale" },
        { src: p.image, label: "Vue détaillée" },
        { src: p.image, label: "Profil & Fiche" },
        { src: p.image, label: "Finitions" },
      ],
      specs: buildGenericSpecs(p.categoryName, p.brand, p.highlights, wInfo),
      similarProducts: similar,
      storeProduct: {
        ...p,
        brandOrigin: wInfo.origin,
        warrantyType: wInfo.warrantyType,
        warrantyDuration: wInfo.duration,
        warrantyUnit: wInfo.unit,
        warrantyMonths: wInfo.warrantyMonthsCompat,
      },
    };

    for (const k of keys) {
      if (!map.has(k)) {
        map.set(k, detail);
      }
    }
  };

  for (const p of PRODUCTS) {
    registerItem(p);
  }

  for (const promo of PROMO_ITEMS) {
    registerItem(promoToStoreProduct(promo), promo.highlights);
  }

  for (const catSlug of getAllListingCategorySlugs()) {
    const catData = getCategoryListingData(catSlug);
    if (!catData) continue;
    for (const item of catData.items) {
      registerItem(
        {
          id: item.id,
          slug: item.id,
          name: item.name,
          brand: item.brand,
          brandSlug: item.brand.toLowerCase().replace(/\s+/g, "-"),
          categorySlug: item.categorySlug,
          categoryName: catData.category.name,
          priceDA: item.cashPriceDZD,
          monthlyPriceDA: item.monthlyDZD,
          rating: 4.8,
          reviewCount: 72,
          image: item.image,
          inStock: true,
          ...buildDefaultWarrantyFields(item.brand),
          isPromo: false,
          highlights: item.highlights,
        },
        item.highlights
      );
    }
  }

  for (const b of ALL_BRANDS) {
    const bd = getBrandDetailConfig(b.slug);
    if (!bd) continue;
    for (const item of bd.products) {
      registerItem({
        id: item.id,
        slug: item.id,
        name: item.name,
        brand: item.brandName,
        brandSlug: item.brandSlug,
        categorySlug: item.categorySlug,
        categoryName: b.displayName,
        priceDA: item.cashPriceDZD,
        monthlyPriceDA: Math.round(item.installmentPriceDZD / 12),
        rating: 4.8,
        reviewCount: 64,
        image: item.image,
        inStock: true,
        ...buildDefaultWarrantyFields(item.brandSlug),
        isPromo: false,
        highlights: item.specsLine.split("•").map((s) => s.trim()),
      });
    }
  }

  for (const pb of PHONE_BRANDS) {
    const pbd = getSmartphoneBrandPageData(pb.slug);
    if (!pbd) continue;
    for (const m of pbd.models) {
      registerItem({
        id: m.id,
        slug: m.id,
        name: `${m.brandLabel} ${m.name} (${m.storage} • ${m.color})`,
        brand: m.brandLabel,
        brandSlug: m.brandSlug,
        categorySlug: "telephones",
        categoryName: "Téléphones",
        priceDA: m.priceDA,
        originalPriceDA: m.originalPriceDA,
        monthlyPriceDA: Math.round(m.priceDA / 3),
        rating: 4.9,
        reviewCount: 78,
        image: m.image,
        inStock: true,
        ...buildDefaultWarrantyFields(m.brandSlug),
        isPromo: m.badge === "Promotion",
        highlights: m.highlights,
      });
    }
  }

  return Array.from(new Set(map.values()));
}

export function getAllSearchableProducts(): Product[] {
  const entries = collectAllProductEntries();
  const bySlug = new Map<string, Product>();
  bySlug.set(FLAGSHIP_SAMSUNG_FRIDGE.storeProduct.slug, FLAGSHIP_SAMSUNG_FRIDGE.storeProduct);
  for (const entry of entries) {
    if (!bySlug.has(entry.storeProduct.slug)) {
      bySlug.set(entry.storeProduct.slug, entry.storeProduct);
    }
  }
  return Array.from(bySlug.values());
}

export function getAllProductSlugs(): string[] {
  const entries = collectAllProductEntries();
  const slugs = new Set<string>();
  for (const e of entries) {
    slugs.add(e.slug);
    slugs.add(e.id);
  }
  return Array.from(slugs);
}

export function getProductDetailBySlug(slug: string): ProductDetailData | null {
  if (
    slug === "ref-samsung-spacemax-580" ||
    slug === "sam-fridge-580" ||
    slug === "prod-samsung-fridge-580" ||
    slug === "refrigerateur-samsung-multi-portes-no-frost-580l"
  ) {
    return FLAGSHIP_SAMSUNG_FRIDGE;
  }

  const all = collectAllProductEntries();
  return all.find((p) => p.slug === slug || p.id === slug) || null;
}

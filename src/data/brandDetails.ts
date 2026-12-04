import type { OfficialBrand, Product } from "@/types/ecommerce";
import { ALL_BRANDS, PRODUCTS } from "./catalog";
import { buildDefaultWarrantyFields, resolveProductWarranty } from "./warranty";

export interface BrandCategoryTab {
  slug: string;
  label: string;
  subtitle: string;
  iconKey: "fridge" | "tv" | "washer" | "ac" | "oven" | "vacuum";
}

export interface BrandCatalogItem {
  id: string;
  name: string;
  brandName: string;
  brandSlug: string;
  categorySlug: string;
  specsLine: string;
  topBadge: string;
  topBadgeTone: "neutral" | "emerald";
  stockLabel: string;
  cashPriceDZD: number;
  installmentPriceDZD: number;
  image: string;
}

export interface BrandOfferItem {
  id: string;
  badge: string;
  badgeTone: "red" | "dark" | "emerald";
  departmentLabel: string;
  name: string;
  specsLine: string;
  cashPriceDZD: number;
  installmentPriceDZD: number;
  image: string;
  categorySlug: string;
}

export interface BrandDetailConfig {
  brand: OfficialBrand;
  heroBadge: string;
  heroTitle: string;
  heroDescription: string;
  heroImage: string;
  categories: BrandCategoryTab[];
  products: BrandCatalogItem[];
  offers: BrandOfferItem[];
  otherBrands: OfficialBrand[];
}

export function formatPriceDZD(amount: number): string {
  return `${amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ")} DZD`;
}

const SAMSUNG_CATEGORIES: BrandCategoryTab[] = [
  {
    slug: "refrigerateurs",
    label: "Réfrigérateurs & Congélateurs",
    subtitle: "Twin Cooling • SpaceMax",
    iconKey: "fridge",
  },
  {
    slug: "televiseurs",
    label: "Téléviseurs QLED & UHD",
    subtitle: "4K Smart TV • HDR10+",
    iconKey: "tv",
  },
  {
    slug: "machines-a-laver",
    label: "Lave-linge & Séchants",
    subtitle: "EcoBubble • AI Control",
    iconKey: "washer",
  },
  {
    slug: "climatiseurs",
    label: "Climatiseurs WindFree™",
    subtitle: "Inverter • Tropicalisés",
    iconKey: "ac",
  },
  {
    slug: "micro-ondes",
    label: "Fours & Micro-ondes",
    subtitle: "Céramique Émail",
    iconKey: "oven",
  },
  {
    slug: "aspirateurs",
    label: "Aspirateurs sans fil Jet",
    subtitle: "Cyclonique • HEPA",
    iconKey: "vacuum",
  },
];

const SAMSUNG_PRODUCTS: BrandCatalogItem[] = [
  {
    id: "sam-fridge-580",
    name: "Réfrigérateur Multi-Portes SpaceMax™ 580L NoFrost Inverter",
    brandName: "SAMSUNG",
    brandSlug: "samsung",
    categorySlug: "refrigerateurs",
    specsLine: "580L • Twin Cooling Plus • Digital Inverter",
    topBadge: "Garantie 24 Mois",
    topBadgeTone: "neutral",
    stockLabel: "En stock Alger",
    cashPriceDZD: 185000,
    installmentPriceDZD: 231250,
    image: "https://ik.imagekit.io/vcnui50e1l/images/cat-fridge.png",
  },
  {
    id: "sam-qled-65",
    name: "Smart TV Samsung 65\" QLED 4K Q60C Quantum HDR",
    brandName: "SAMSUNG",
    brandSlug: "samsung",
    categorySlug: "televiseurs",
    specsLine: "65 Pouces • 4K Quantum HDR • Tizen OS",
    topBadge: "Expédition 24h",
    topBadgeTone: "neutral",
    stockLabel: "En stock disponible",
    cashPriceDZD: 145000,
    installmentPriceDZD: 181250,
    image: "https://ik.imagekit.io/vcnui50e1l/images/cat-tv.png",
  },
  {
    id: "sam-ecobubble-9kg",
    name: "Lave-linge EcoBubble™ 9kg Inverter Hygiène Vapeur",
    brandName: "SAMSUNG",
    brandSlug: "samsung",
    categorySlug: "machines-a-laver",
    specsLine: "9 kg • 1400 tr/min • Moteur Digital Inverter",
    topBadge: "Garantie 24 Mois",
    topBadgeTone: "neutral",
    stockLabel: "Retrait 24h Alger",
    cashPriceDZD: 89000,
    installmentPriceDZD: 111250,
    image: "https://ik.imagekit.io/vcnui50e1l/images/cat-washer.png",
  },
  {
    id: "sam-windfree-12000",
    name: "Climatiseur Samsung WindFree™ Comfort 12000 BTU Tropicalisé",
    brandName: "SAMSUNG",
    brandSlug: "samsung",
    categorySlug: "climatiseurs",
    specsLine: "12000 BTU • Mode WindFree • Classe A++",
    topBadge: "Livraison 48h",
    topBadgeTone: "emerald",
    stockLabel: "Livraison 58 Wilayas",
    cashPriceDZD: 98000,
    installmentPriceDZD: 122500,
    image: "https://ik.imagekit.io/vcnui50e1l/images/cat-ac.png",
  },
  {
    id: "sam-combine-385",
    name: "Réfrigérateur Combiné NoFrost 385L All-Around Cooling",
    brandName: "SAMSUNG",
    brandSlug: "samsung",
    categorySlug: "refrigerateurs",
    specsLine: "385L • All-Around Cooling • Finition Inox",
    topBadge: "Garantie 24 Mois",
    topBadgeTone: "neutral",
    stockLabel: "En stock Oran & Alger",
    cashPriceDZD: 118000,
    installmentPriceDZD: 147500,
    image: "https://ik.imagekit.io/vcnui50e1l/images/hero-kitchen.png",
  },
  {
    id: "sam-cu7000-55",
    name: "Téléviseur Samsung Crystal UHD 55\" 4K Smart CU7000",
    brandName: "SAMSUNG",
    brandSlug: "samsung",
    categorySlug: "televiseurs",
    specsLine: "55 Pouces • PurColor • Crystal Processor 4K",
    topBadge: "Expédition 24h",
    topBadgeTone: "neutral",
    stockLabel: "En stock Alger",
    cashPriceDZD: 82000,
    installmentPriceDZD: 102500,
    image: "https://ik.imagekit.io/vcnui50e1l/images/cat-tv.png",
  },
  {
    id: "sam-mw-28l",
    name: "Micro-ondes Grill Samsung 28L Céramique Émail",
    brandName: "SAMSUNG",
    brandSlug: "samsung",
    categorySlug: "micro-ondes",
    specsLine: "28 Litres • 900W • Cavité Céramique Émail",
    topBadge: "Garantie 24 Mois",
    topBadgeTone: "neutral",
    stockLabel: "Retrait 24h Alger",
    cashPriceDZD: 28500,
    installmentPriceDZD: 35625,
    image: "https://ik.imagekit.io/vcnui50e1l/images/cat-microwave.png",
  },
  {
    id: "sam-jet75",
    name: "Aspirateur Balai Sans Fil Samsung Jet 75 Pet",
    brandName: "SAMSUNG",
    brandSlug: "samsung",
    categorySlug: "aspirateurs",
    specsLine: "200W Aspiration • Autonomie 60 min • Filtre HEPA",
    topBadge: "Expédition 24h",
    topBadgeTone: "neutral",
    stockLabel: "En stock disponible",
    cashPriceDZD: 64000,
    installmentPriceDZD: 80000,
    image: "https://ik.imagekit.io/vcnui50e1l/images/cat-vacuum.png",
  },
];

const SAMSUNG_OFFERS: BrandOfferItem[] = [
  {
    id: "sam-offer-fridge",
    badge: "PROMO -15%",
    badgeTone: "red",
    departmentLabel: "SAMSUNG GROS ÉLECTRO",
    name: "Réfrigérateur Multi-Portes SpaceMax™ 580L NoFrost Inverter",
    specsLine: "580L • Twin Cooling Plus • Digital Inverter",
    cashPriceDZD: 185000,
    installmentPriceDZD: 231250,
    image: "https://ik.imagekit.io/vcnui50e1l/images/cat-fridge.png",
    categorySlug: "refrigerateurs",
  },
  {
    id: "sam-offer-tv",
    badge: "VENTE FLASH",
    badgeTone: "dark",
    departmentLabel: "SAMSUNG TV & AUDIO",
    name: "TV Samsung 65\" QLED 4K Smart Q60C Quantum HDR",
    specsLine: "65 Pouces • QLED 4K • Tizen OS Smart TV",
    cashPriceDZD: 145000,
    installmentPriceDZD: 181250,
    image: "https://ik.imagekit.io/vcnui50e1l/images/cat-tv.png",
    categorySlug: "televiseurs",
  },
  {
    id: "sam-offer-washer",
    badge: "LIVRAISON OFFERTE",
    badgeTone: "emerald",
    departmentLabel: "SAMSUNG LAVAGE",
    name: "Lave-linge Samsung EcoBubble™ 9kg Inverter AI Control",
    specsLine: "9 kg • 1400 tr/min • Moteur Digital Inverter",
    cashPriceDZD: 89000,
    installmentPriceDZD: 111250,
    image: "https://ik.imagekit.io/vcnui50e1l/images/cat-washer.png",
    categorySlug: "machines-a-laver",
  },
];

const GENERIC_CATEGORIES: BrandCategoryTab[] = [
  { slug: "refrigerateurs", label: "Réfrigérateurs & Froid", subtitle: "No Frost • Inverter", iconKey: "fridge" },
  { slug: "televiseurs", label: "Téléviseurs 4K & Smart", subtitle: "QLED • OLED • UHD", iconKey: "tv" },
  { slug: "machines-a-laver", label: "Lave-linge & Lavage", subtitle: "Éco-Performance", iconKey: "washer" },
  { slug: "climatiseurs", label: "Climatiseurs Split", subtitle: "Tropicalisés A+++", iconKey: "ac" },
  { slug: "cuisinieres", label: "Cuisson & Micro-ondes", subtitle: "Fours • Tables", iconKey: "oven" },
  { slug: "aspirateurs", label: "Entretien & Maison", subtitle: "Sans fil • Silencieux", iconKey: "vacuum" },
];

export function toStoreProduct(item: BrandCatalogItem | BrandOfferItem, brand: OfficialBrand): Product {
  return {
    id: item.id,
    slug: item.id,
    name: item.name,
    brand: brand.wordmark,
    brandSlug: brand.slug,
    categorySlug: item.categorySlug,
    categoryName: brand.displayName,
    priceDA: item.cashPriceDZD,
    monthlyPriceDA: Math.round(item.installmentPriceDZD / 12),
    rating: 4.8,
    reviewCount: 64,
    image: item.image,
    inStock: true,
    ...buildDefaultWarrantyFields(brand.slug),
    isPromo: false,
    highlights: item.specsLine.split("•").map((s) => s.trim()),
  };
}

export function getBrandDetailConfig(slug: string): BrandDetailConfig | null {
  const brand = ALL_BRANDS.find((b) => b.slug === slug);
  if (!brand) return null;

  const warrantyInfo = resolveProductWarranty(brand.slug);
  const warrantyBadgeLabel = warrantyInfo.badgeLabel;
  const heroWarrantyBadge = warrantyInfo.isLocal
    ? "Marque locale • Garantie 24 mois"
    : "Marque importée • Garantie de marche : 24 heures";
  const heroWarrantySentence = warrantyInfo.isLocal
    ? "bénéficient de la garantie des marques locales de 24 mois avec réseau SAV officiel"
    : "bénéficient d'une garantie de marche de 24 heures après réception pour vérifier le bon fonctionnement du produit";

  const preferredOtherSlugs = ["lg", "bosch", "condor", "beko", "whirlpool", "philips"].filter(
    (s) => s !== brand.slug
  );
  const otherBrands = preferredOtherSlugs
    .slice(0, 4)
    .map((s) => ALL_BRANDS.find((b) => b.slug === s))
    .filter((b): b is OfficialBrand => Boolean(b));

  if (brand.slug === "samsung") {
    return {
      brand,
      heroBadge: heroWarrantyBadge,
      heroTitle: "Découvrez Samsung",
      heroDescription:
        "Explorez notre sélection certifiée de produits Samsung disponibles chez Électroménager Monde. Tous les articles bénéficient du réseau SAV officiel en Algérie (garantie 24 mois) et de la livraison express sécurisée 58 Wilayas.",
      heroImage: "https://ik.imagekit.io/vcnui50e1l/images/hero-kitchen.png",
      categories: SAMSUNG_CATEGORIES,
      products: SAMSUNG_PRODUCTS,
      offers: SAMSUNG_OFFERS,
      otherBrands,
    };
  }

  // Catalogue dynamique propre pour toutes les autres marques officielles
  const matchedProducts = PRODUCTS.filter((p) => p.brandSlug === brand.slug);
  const baseCatalog: BrandCatalogItem[] =
    matchedProducts.length > 0
      ? matchedProducts.map((p, i) => ({
          id: p.id,
          name: p.name,
          brandName: brand.wordmark,
          brandSlug: brand.slug,
          categorySlug: p.categorySlug,
          specsLine: p.highlights.join(" • "),
          topBadge: i % 2 === 0 ? warrantyBadgeLabel : "Expédition 24h",
          topBadgeTone: i === 3 ? "emerald" : "neutral",
          stockLabel: "En stock Alger",
          cashPriceDZD: p.priceDA,
          installmentPriceDZD: Math.round(p.priceDA * 1.25),
          image: p.image,
        }))
      : [
          {
            id: `${brand.slug}-fridge`,
            name: `Réfrigérateur Combiné ${brand.displayName} No Frost 460L Inox`,
            brandName: brand.wordmark,
            brandSlug: brand.slug,
            categorySlug: "refrigerateurs",
            specsLine: `460L • Total No Frost • ${warrantyBadgeLabel}`,
            topBadge: warrantyBadgeLabel,
            topBadgeTone: "neutral",
            stockLabel: "En stock Alger",
            cashPriceDZD: 94000,
            installmentPriceDZD: 117500,
            image: "https://ik.imagekit.io/vcnui50e1l/images/cat-fridge.png",
          },
          {
            id: `${brand.slug}-tv`,
            name: `Téléviseur ${brand.displayName} 55" 4K UHD Smart TV HDR`,
            brandName: brand.wordmark,
            brandSlug: brand.slug,
            categorySlug: "televiseurs",
            specsLine: "55 Pouces • 4K Ultra HD • Smart TV",
            topBadge: "Expédition 24h",
            topBadgeTone: "neutral",
            stockLabel: "En stock disponible",
            cashPriceDZD: 88000,
            installmentPriceDZD: 110000,
            image: "https://ik.imagekit.io/vcnui50e1l/images/cat-tv.png",
          },
          {
            id: `${brand.slug}-washer`,
            name: `Lave-linge ${brand.displayName} 8kg Inverter Silencieux`,
            brandName: brand.wordmark,
            brandSlug: brand.slug,
            categorySlug: "machines-a-laver",
            specsLine: "8 kg • 1400 tr/min • Programme Vapeur",
            topBadge: warrantyBadgeLabel,
            topBadgeTone: "neutral",
            stockLabel: "Retrait 24h Alger",
            cashPriceDZD: 76000,
            installmentPriceDZD: 95000,
            image: "https://ik.imagekit.io/vcnui50e1l/images/cat-washer.png",
          },
          {
            id: `${brand.slug}-ac`,
            name: `Climatiseur Split ${brand.displayName} 12000 BTU Inverter`,
            brandName: brand.wordmark,
            brandSlug: brand.slug,
            categorySlug: "climatiseurs",
            specsLine: "12000 BTU • Tropicalisé • Classe A++",
            topBadge: "Livraison 48h",
            topBadgeTone: "emerald",
            stockLabel: "Livraison 58 Wilayas",
            cashPriceDZD: 69000,
            installmentPriceDZD: 86250,
            image: "https://ik.imagekit.io/vcnui50e1l/images/cat-ac.png",
          },
        ];

  const offers: BrandOfferItem[] = baseCatalog.slice(0, 3).map((item, idx) => ({
    id: `${item.id}-offer`,
    badge: idx === 0 ? "PROMO -15%" : idx === 1 ? "VENTE FLASH" : "LIVRAISON OFFERTE",
    badgeTone: idx === 0 ? "red" : idx === 1 ? "dark" : "emerald",
    departmentLabel: `${brand.wordmark} SÉLECTION`,
    name: item.name,
    specsLine: item.specsLine,
    cashPriceDZD: item.cashPriceDZD,
    installmentPriceDZD: item.installmentPriceDZD,
    image: item.image,
    categorySlug: item.categorySlug,
  }));

  return {
    brand,
    heroBadge: heroWarrantyBadge,
    heroTitle: `Découvrez ${brand.displayName}`,
    heroDescription: `Explorez notre sélection certifiée de produits ${brand.displayName} disponibles chez Électroménager Monde. Tous les articles ${heroWarrantySentence} et de la livraison express sécurisée 58 Wilayas.`,
    heroImage: "https://ik.imagekit.io/vcnui50e1l/images/hero-kitchen.png",
    categories: GENERIC_CATEGORIES,
    products: baseCatalog,
    offers,
    otherBrands,
  };
}

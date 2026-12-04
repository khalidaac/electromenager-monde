import type { Category, Product } from "@/types/ecommerce";
import { ALL_CATEGORIES, CATEGORIES, PRODUCTS } from "./catalog";
import { buildDefaultWarrantyFields, resolveProductWarranty } from "./warranty";

export interface CategorySubFilter {
  slug: string;
  label: string;
}

export interface CategoryListingItem {
  id: string;
  brand: string;
  name: string;
  specsLine: string;
  subCategorySlug: string;
  stockBadge: string;
  imageBadge: string;
  imageBadgeTone: "dark" | "emerald" | "slate";
  cashPriceDZD: number;
  installmentPriceDZD: number;
  monthlyDZD: number;
  image: string;
  categorySlug: string;
  highlights: string[];
}

export interface CategoryListingData {
  category: Category;
  subtitle: string;
  allFilterLabel: string;
  subFilters: CategorySubFilter[];
  items: CategoryListingItem[];
}

const REFRIGERATOR_SUBFILTERS: CategorySubFilter[] = [
  { slug: "tous", label: "Tous les réfrigérateurs" },
  { slug: "combines", label: "Réfrigérateurs combinés" },
  { slug: "americains", label: "Réfrigérateurs américains" },
  { slug: "deux-portes", label: "Deux portes" },
  { slug: "mini", label: "Mini réfrigérateurs" },
  { slug: "congelateurs", label: "Congélateurs" },
];

const REFRIGERATOR_ITEMS: CategoryListingItem[] = [
  {
    id: "ref-samsung-spacemax-580",
    brand: "SAMSUNG",
    name: "Réfrigérateur Multi-Portes SpaceMax™ 580L",
    specsLine: "580L • Twin Cooling Plus • Digital Inverter",
    subCategorySlug: "americains",
    stockBadge: "En stock",
    imageBadge: "GARANTIE 24M",
    imageBadgeTone: "dark",
    cashPriceDZD: 185000,
    installmentPriceDZD: 231250,
    monthlyDZD: 19270,
    image: "https://ik.imagekit.io/vcnui50e1l/images/cat-fridge.png",
    categorySlug: "refrigerateurs",
    highlights: ["580 Litres", "Twin Cooling Plus", "Compresseur Digital Inverter"],
  },
  {
    id: "ref-lg-instaview-601",
    brand: "LG ELECTRONICS",
    name: "InstaView™ Door-in-Door 601L Matt Black",
    specsLine: "601L • DoorCooling+™ • No Frost Multi-Airflow",
    subCategorySlug: "americains",
    stockBadge: "Expédition 24h",
    imageBadge: "TOP VENTE",
    imageBadgeTone: "emerald",
    cashPriceDZD: 295000,
    installmentPriceDZD: 368750,
    monthlyDZD: 30730,
    image: "https://ik.imagekit.io/vcnui50e1l/images/hero-kitchen.png",
    categorySlug: "refrigerateurs",
    highlights: ["601 Litres", "Panneau InstaView™", "LinearCooling™"],
  },
  {
    id: "ref-bosch-vitafresh-505",
    brand: "BOSCH",
    name: "Série 6 VitaFresh XXL 505L Inox",
    specsLine: "505L • VitaFresh Pro 0°C • NoFrost MultiAirflow",
    subCategorySlug: "combines",
    stockBadge: "En stock 58 Wilayas",
    imageBadge: "GARANTIE 24M",
    imageBadgeTone: "dark",
    cashPriceDZD: 210000,
    installmentPriceDZD: 262500,
    monthlyDZD: 21875,
    image: "https://ik.imagekit.io/vcnui50e1l/images/cat-freezer.png",
    categorySlug: "refrigerateurs",
    highlights: ["505 Litres", "Zone VitaFresh 0°C", "Inox Anti-traces"],
  },
  {
    id: "ref-condor-side-520",
    brand: "CONDOR",
    name: "Side-by-Side Inverter TS Tropicalisé 520L",
    specsLine: "520L • Compresseur TS Climat Chaud • NoFrost",
    subCategorySlug: "americains",
    stockBadge: "Expédition 24h",
    imageBadge: "PROMO ÉTÉ",
    imageBadgeTone: "slate",
    cashPriceDZD: 129000,
    installmentPriceDZD: 161250,
    monthlyDZD: 13438,
    image: "https://ik.imagekit.io/vcnui50e1l/images/cat-fridge.png",
    categorySlug: "refrigerateurs",
    highlights: ["520 Litres", "Tropicalisé T3", "Afficheur Digital LED"],
  },
  {
    id: "ref-beko-harvestfresh-450",
    brand: "BEKO",
    name: "Combiné HarvestFresh™ NeoFrost™ 450L",
    specsLine: "450L • Technologie 3 Couleurs • Double Refroidissement",
    subCategorySlug: "combines",
    stockBadge: "En stock immédiat",
    imageBadge: "GARANTIE 24M",
    imageBadgeTone: "dark",
    cashPriceDZD: 115000,
    installmentPriceDZD: 143750,
    monthlyDZD: 11980,
    image: "https://ik.imagekit.io/vcnui50e1l/images/cat-freezer.png",
    categorySlug: "refrigerateurs",
    highlights: ["450 Litres", "HarvestFresh™", "Compresseur ProSmart™"],
  },
  {
    id: "ref-whirlpool-6sense-480",
    brand: "WHIRLPOOL",
    name: "Deux Portes 6ème Sens Total NoFrost 480L",
    specsLine: "480L • Technologie 6th SENSE • FreshBox+",
    subCategorySlug: "deux-portes",
    stockBadge: "Expédition express",
    imageBadge: "GARANTIE 24M",
    imageBadgeTone: "dark",
    cashPriceDZD: 168000,
    installmentPriceDZD: 210000,
    monthlyDZD: 17500,
    image: "https://ik.imagekit.io/vcnui50e1l/images/hero-kitchen.png",
    categorySlug: "refrigerateurs",
    highlights: ["480 Litres", "Capteurs 6th SENSE", "Total NoFrost"],
  },
  {
    id: "ref-brandt-eco-380",
    brand: "BRANDT",
    name: "Réfrigérateur Deux Portes Éco-Silence 380L",
    specsLine: "380L • Dégivrage Manuel Assisté • Classe A++",
    subCategorySlug: "deux-portes",
    stockBadge: "En stock",
    imageBadge: "GARANTIE 24M",
    imageBadgeTone: "dark",
    cashPriceDZD: 98000,
    installmentPriceDZD: 122500,
    monthlyDZD: 10210,
    image: "https://ik.imagekit.io/vcnui50e1l/images/cat-fridge.png",
    categorySlug: "refrigerateurs",
    highlights: ["380 Litres", "Ultra Silencieux 39 dB", "Classe A++"],
  },
  {
    id: "ref-hisense-crossdoor-490",
    brand: "HISENSE",
    name: "Cross-Door Multi-Zones PureFlat 490L",
    specsLine: "490L • My Fresh Choice Variable • Triple Zone",
    subCategorySlug: "americains",
    stockBadge: "Expédition 24h",
    imageBadge: "NOUVEAU",
    imageBadgeTone: "emerald",
    cashPriceDZD: 179000,
    installmentPriceDZD: 223750,
    monthlyDZD: 18645,
    image: "https://ik.imagekit.io/vcnui50e1l/images/cat-freezer.png",
    categorySlug: "refrigerateurs",
    highlights: ["490 Litres", "Zone Convertible", "PureFlat Design"],
  },
  {
    id: "ref-condor-mini-95",
    brand: "CONDOR",
    name: "Mini Réfrigérateur Bar & Bureau 95L Compact",
    specsLine: "95L • Compartiment Freezer • Ultra Silencieux",
    subCategorySlug: "mini",
    stockBadge: "En stock",
    imageBadge: "GARANTIE 24M",
    imageBadgeTone: "dark",
    cashPriceDZD: 39000,
    installmentPriceDZD: 48750,
    monthlyDZD: 4065,
    image: "https://ik.imagekit.io/vcnui50e1l/images/cat-fridge.png",
    categorySlug: "refrigerateurs",
    highlights: ["95 Litres", "Format Compact", "Faible Consommation"],
  },
  {
    id: "ref-condor-congelateur-300",
    brand: "CONDOR",
    name: "Congélateur Vertical No Frost 300L 7 Tiroirs Inox",
    specsLine: "300L • Super Congélation • Total No Frost",
    subCategorySlug: "congelateurs",
    stockBadge: "En stock 58 Wilayas",
    imageBadge: "GARANTIE 24M",
    imageBadgeTone: "dark",
    cashPriceDZD: 84000,
    installmentPriceDZD: 105000,
    monthlyDZD: 8750,
    image: "https://ik.imagekit.io/vcnui50e1l/images/cat-freezer.png",
    categorySlug: "refrigerateurs",
    highlights: ["300 Litres", "7 Tiroirs Transparents", "Alarme Porte Ouverte"],
  },
];

export function categoryItemToStoreProduct(item: CategoryListingItem, categoryName: string): Product {
  return {
    id: item.id,
    slug: item.id,
    name: item.name,
    brand: item.brand,
    brandSlug: item.brand.toLowerCase().replace(/\s+/g, "-"),
    categorySlug: item.categorySlug,
    categoryName,
    priceDA: item.cashPriceDZD,
    monthlyPriceDA: item.monthlyDZD,
    rating: 4.8,
    reviewCount: 68,
    image: item.image,
    inStock: true,
    ...buildDefaultWarrantyFields(item.brand),
    isPromo: item.imageBadge.includes("PROMO"),
    highlights: item.highlights,
  };
}

export function getAllListingCategorySlugs(): string[] {
  const combined = [...ALL_CATEGORIES, ...CATEGORIES];
  const unique = Array.from(new Set(combined.map((c) => c.slug)));
  return unique.filter((slug) => slug !== "telephones");
}

export function getCategoryListingData(slug: string): CategoryListingData | null {
  if (slug === "telephones") return null;

  const category =
    ALL_CATEGORIES.find((c) => c.slug === slug) ??
    CATEGORIES.find((c) => c.slug === slug);

  if (!category) return null;

  if (slug === "refrigerateurs") {
    return {
      category,
      subtitle: "Découvrez notre sélection officielle de réfrigérateurs.",
      allFilterLabel: "Tous les réfrigérateurs",
      subFilters: REFRIGERATOR_SUBFILTERS,
      items: REFRIGERATOR_ITEMS,
    };
  }

  const matching = PRODUCTS.filter((p) => p.categorySlug === slug);
  const baseImage = category.image;

  const generatedItems: CategoryListingItem[] =
    matching.length >= 4
      ? matching.map((p, idx) => {
          const wInfo = resolveProductWarranty(p);
          return {
            id: p.id,
            brand: p.brand.toUpperCase(),
            name: p.name,
            specsLine: p.highlights.join(" • "),
            subCategorySlug: idx % 2 === 0 ? "populaire" : "premium",
            stockBadge: idx % 2 === 0 ? "En stock" : "Expédition 24h",
            imageBadge:
              idx === 1
                ? "TOP VENTE"
                : wInfo.isLocal
                  ? "GARANTIE 24 MOIS"
                  : "MARCHE 24H",
            imageBadgeTone: idx === 1 ? "emerald" : "dark",
            cashPriceDZD: p.priceDA,
            installmentPriceDZD: Math.round(p.priceDA * 1.25),
            monthlyDZD: Math.round((p.priceDA * 1.25) / 12),
            image: p.image,
            categorySlug: slug,
            highlights: p.highlights,
          };
        })
      : [
          ...matching.map((p, idx) => ({
            id: p.id,
            brand: p.brand.toUpperCase(),
            name: p.name,
            specsLine: p.highlights.join(" • "),
            subCategorySlug: idx % 2 === 0 ? "populaire" : "premium",
            stockBadge: "En stock",
            imageBadge: "TOP VENTE",
            imageBadgeTone: "emerald" as const,
            cashPriceDZD: p.priceDA,
            installmentPriceDZD: Math.round(p.priceDA * 1.25),
            monthlyDZD: Math.round((p.priceDA * 1.25) / 12),
            image: p.image,
            categorySlug: slug,
            highlights: p.highlights,
          })),
          ...[
            { brand: "SAMSUNG", suffix: "Série Pro Inverter", price: 112000, sub: "premium", badge: "GARANTIE 24M", tone: "dark" as const },
            { brand: "LG ELECTRONICS", suffix: "Smart AI Édition", price: 128000, sub: "populaire", badge: "NOUVEAU", tone: "emerald" as const },
            { brand: "BOSCH", suffix: "Série 6 Silence+", price: 135000, sub: "premium", badge: "GARANTIE 24M", tone: "dark" as const },
            { brand: "CONDOR", suffix: "Tropicalisé Algérie", price: 69000, sub: "eco", badge: "PROMO ÉTÉ", tone: "slate" as const },
            { brand: "BRANDT", suffix: "Éco-Performance A++", price: 84000, sub: "eco", badge: "GARANTIE 24M", tone: "dark" as const },
          ]
            .slice(0, Math.max(4, 8 - matching.length))
            .map((tpl, i) => {
              const installment = Math.round(tpl.price * 1.25);
              const wInfo = resolveProductWarranty(tpl.brand);
              return {
                id: `${slug}-${tpl.brand.toLowerCase().replace(/\s+/g, "-")}-${i}`,
                brand: tpl.brand,
                name: `${category.name} ${tpl.brand.split(" ")[0]} ${tpl.suffix}`,
                specsLine: `${category.name} certifié • ${wInfo.badgeLabel} • Livraison 58 Wilayas`,
                subCategorySlug: tpl.sub,
                stockBadge: i % 2 === 0 ? "En stock 58 Wilayas" : "Expédition 24h",
                imageBadge: tpl.badge,
                imageBadgeTone: tpl.tone,
                cashPriceDZD: tpl.price,
                installmentPriceDZD: installment,
                monthlyDZD: Math.round(installment / 12),
                image: baseImage,
                categorySlug: slug,
                highlights: ["Neuf & Scellé", wInfo.badgeLabel, "Livraison 58 Wilayas"],
              };
            }),
        ];

  return {
    category,
    subtitle: `Découvrez notre sélection officielle de ${category.name.toLowerCase()}.`,
    allFilterLabel: `Tous les ${category.name.toLowerCase()}`,
    subFilters: [
      { slug: "tous", label: `Tous (${generatedItems.length})` },
      { slug: "populaire", label: "Les plus demandés" },
      { slug: "premium", label: "Gamme Inverter / Pro" },
      { slug: "eco", label: "Meilleur rapport qualité-prix" },
    ],
    items: generatedItems,
  };
}

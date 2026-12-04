import type { Product } from "@/types/ecommerce";
import { PHONE_BRANDS, PHONE_PRODUCTS, type PhoneBrandCard } from "./phoneBrands";
import { buildDefaultWarrantyFields, resolveProductWarranty } from "./warranty";

export interface SmartphoneItem {
  id: string;
  brandSlug: string;
  brandLabel: string;
  name: string;
  storage: "64 Go" | "128 Go" | "256 Go" | "512 Go";
  color: string;
  screenSize: string;
  stockStatus: "En stock" | "Stock limité";
  badge?: "Nouveau" | "Promotion";
  priceDA: number;
  originalPriceDA?: number;
  image: string;
  highlights: string[];
}

export interface SmartphoneBrandPageData {
  brand: PhoneBrandCard;
  models: SmartphoneItem[];
}

const APPLE_MODELS: SmartphoneItem[] = [
  {
    id: "app-iphone-16-pro-max",
    brandSlug: "apple",
    brandLabel: "APPLE",
    name: "iPhone 16 Pro Max",
    storage: "256 Go",
    color: "Titane Naturel",
    screenSize: "6.9\"",
    stockStatus: "En stock",
    badge: "Nouveau",
    priceDA: 279000,
    image: "https://ik.imagekit.io/vcnui50e1l/images/phones/iphone-15-pro.jpg",
    highlights: ["Puce A18 Pro", "Écran Super Retina XDR 120Hz", "Caméra Fusion 48 MP"],
  },
  {
    id: "app-iphone-16-pro",
    brandSlug: "apple",
    brandLabel: "APPLE",
    name: "iPhone 16 Pro",
    storage: "256 Go",
    color: "Titane Noir",
    screenSize: "6.3\"",
    stockStatus: "En stock",
    badge: "Nouveau",
    priceDA: 249000,
    image: "https://ik.imagekit.io/vcnui50e1l/images/phones/iphone-pro-angle.jpg",
    highlights: ["Puce A18 Pro", "Contrôle de l'appareil photo", "Titane grade 5"],
  },
  {
    id: "app-iphone-16",
    brandSlug: "apple",
    brandLabel: "APPLE",
    name: "iPhone 16",
    storage: "128 Go",
    color: "Bleu Outremer",
    screenSize: "6.1\"",
    stockStatus: "En stock",
    badge: "Nouveau",
    priceDA: 189000,
    image: "https://ik.imagekit.io/vcnui50e1l/images/phones/iphone-15.jpg",
    highlights: ["Puce A18", "Bouton Action", "Dynamic Island"],
  },
  {
    id: "app-iphone-15-pro-max",
    brandSlug: "apple",
    brandLabel: "APPLE",
    name: "iPhone 15 Pro Max",
    storage: "256 Go",
    color: "Titane Bleu",
    screenSize: "6.7\"",
    stockStatus: "En stock",
    badge: "Promotion",
    priceDA: 225000,
    originalPriceDA: 245000,
    image: "https://ik.imagekit.io/vcnui50e1l/images/phones/iphone-15-pro.jpg",
    highlights: ["Puce A17 Pro", "Téléobjectif x5", "USB-C 10 Gb/s"],
  },
  {
    id: "app-iphone-15-pro",
    brandSlug: "apple",
    brandLabel: "APPLE",
    name: "iPhone 15 Pro",
    storage: "128 Go",
    color: "Titane Naturel",
    screenSize: "6.1\"",
    stockStatus: "En stock",
    priceDA: 199000,
    image: "https://ik.imagekit.io/vcnui50e1l/images/phones/iphone-pro-angle.jpg",
    highlights: ["Puce A17 Pro", "Châssis Titane", "ProMotion 120Hz"],
  },
  {
    id: "app-iphone-15",
    brandSlug: "apple",
    brandLabel: "APPLE",
    name: "iPhone 15",
    storage: "128 Go",
    color: "Rose",
    screenSize: "6.1\"",
    stockStatus: "En stock",
    badge: "Promotion",
    priceDA: 158000,
    originalPriceDA: 174000,
    image: "https://ik.imagekit.io/vcnui50e1l/images/phones/iphone-15.jpg",
    highlights: ["Puce A16 Bionic", "Capteur 48 MP", "Port USB-C"],
  },
  {
    id: "app-iphone-14",
    brandSlug: "apple",
    brandLabel: "APPLE",
    name: "iPhone 14",
    storage: "128 Go",
    color: "Minuit",
    screenSize: "6.1\"",
    stockStatus: "En stock",
    priceDA: 129000,
    image: "https://ik.imagekit.io/vcnui50e1l/images/cat-phones.png",
    highlights: ["Puce A15 Bionic", "Détection d'accident", "Mode Action"],
  },
  {
    id: "app-iphone-13",
    brandSlug: "apple",
    brandLabel: "APPLE",
    name: "iPhone 13",
    storage: "128 Go",
    color: "Lumière Stellaire",
    screenSize: "6.1\"",
    stockStatus: "Stock limité",
    priceDA: 109000,
    image: "https://ik.imagekit.io/vcnui50e1l/images/phones/iphone-13.jpg",
    highlights: ["Super Retina XDR", "Double appareil 12 MP", "5G Ultra rapide"],
  },
  {
    id: "app-iphone-16-plus",
    brandSlug: "apple",
    brandLabel: "APPLE",
    name: "iPhone 16 Plus",
    storage: "256 Go",
    color: "Vert Sarcelle",
    screenSize: "6.7\"",
    stockStatus: "En stock",
    badge: "Nouveau",
    priceDA: 209000,
    image: "https://ik.imagekit.io/vcnui50e1l/images/phones/iphone-15.jpg",
    highlights: ["Grand écran 6.7\"", "Autonomie record", "Puce A18"],
  },
  {
    id: "app-iphone-16-pro-max-512",
    brandSlug: "apple",
    brandLabel: "APPLE",
    name: "iPhone 16 Pro Max",
    storage: "512 Go",
    color: "Titane Sable",
    screenSize: "6.9\"",
    stockStatus: "En stock",
    badge: "Nouveau",
    priceDA: 315000,
    image: "https://ik.imagekit.io/vcnui50e1l/images/phones/iphone-15-pro.jpg",
    highlights: ["512 Go ProRes", "Puce A18 Pro", "Garantie de marche : 24 heures"],
  },
];

export function smartphoneToStoreProduct(item: SmartphoneItem): Product {
  const warranty = buildDefaultWarrantyFields(item.brandSlug);
  return {
    id: item.id,
    slug: item.id,
    name: `${item.brandLabel} ${item.name} (${item.storage} • ${item.color})`,
    brand: item.brandLabel,
    brandSlug: item.brandSlug,
    categorySlug: "telephones",
    categoryName: "Téléphones",
    priceDA: item.priceDA,
    originalPriceDA: item.originalPriceDA,
    monthlyPriceDA: Math.round(item.priceDA / 3),
    rating: 4.9,
    reviewCount: 74,
    image: item.image,
    inStock: true,
    ...warranty,
    isPromo: item.badge === "Promotion",
    highlights: item.highlights,
  };
}

export function getSmartphoneBrandPageData(brandSlug: string): SmartphoneBrandPageData | null {
  const brand = PHONE_BRANDS.find((b) => b.slug === brandSlug);
  if (!brand) return null;

  if (brandSlug === "apple") {
    return { brand, models: APPLE_MODELS };
  }

  const baseMatches = PHONE_PRODUCTS.filter((p) => p.brandSlug === brandSlug);
  const generated: SmartphoneItem[] = baseMatches.map((p, idx) => ({
    id: p.id,
    brandSlug: brand.slug,
    brandLabel: brand.name.toUpperCase(),
    name: p.name.replace(`${brand.name} `, ""),
    storage: p.name.includes("512") ? "512 Go" : p.name.includes("128") ? "128 Go" : "256 Go",
    color: idx % 2 === 0 ? "Noir Titane" : "Argent",
    screenSize: "6.7\"",
    stockStatus: "En stock",
    badge: p.badgeLabel === "NOUVEAUTÉ" ? "Nouveau" : p.originalPriceDA ? "Promotion" : undefined,
    priceDA: p.priceDA,
    originalPriceDA: p.originalPriceDA,
    image: p.image,
    highlights: p.highlights,
  }));

  // Compléter avec des variantes officielles de la marque pour un affichage riche & homogène
  const flagshipTokens = brand.flagshipModels
    .split("•")
    .map((s) => s.trim())
    .filter((s) => !/iOS|HyperOS|ColorOS|XMAGE|mAh/i.test(s));

  const extraModels: SmartphoneItem[] = flagshipTokens
    .slice(0, 4)
    .map((modelName, idx) => ({
      id: `${brand.slug}-extra-${idx}`,
      brandSlug: brand.slug,
      brandLabel: brand.name.toUpperCase(),
      name: modelName,
      storage: idx === 0 ? "512 Go" : idx === 1 ? "256 Go" : "128 Go",
      color: idx % 2 === 0 ? "Gris Minéral" : "Bleu Nuit",
      screenSize: idx === 0 ? "6.8\"" : "6.6\"",
      stockStatus: idx === 3 ? "Stock limité" : "En stock",
      badge: idx === 0 ? "Nouveau" : idx === 2 ? "Promotion" : undefined,
      priceDA: 145000 - idx * 24000,
      originalPriceDA: idx === 2 ? 112000 : undefined,
      image: "https://ik.imagekit.io/vcnui50e1l/images/cat-phones.png",
      highlights: [
        "Neuf & Scellé d'origine",
        "Compatibilité 4G/5G Algérie",
        resolveProductWarranty(brand.slug).badgeLabel,
      ],
    }));

  const combined = [...generated];
  for (const extra of extraModels) {
    if (!combined.some((m) => m.name.toLowerCase().includes(extra.name.toLowerCase()))) {
      combined.push(extra);
    }
  }

  return { brand, models: combined };
}

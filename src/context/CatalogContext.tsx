"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { ALL_BRANDS, ALL_CATEGORIES, BRANDS, CATEGORIES, PRODUCTS } from "@/data/catalog";
import { PROMO_ITEMS, type PromoCategoryKey, type PromoItem } from "@/data/promotions";
import { adminRepository } from "@/lib/admin/repository";
import type { AdminBrand, AdminCategory, AdminProduct, AdminPromotion, AdminSettings } from "@/lib/admin/types";
import type { Brand, Category, OfficialBrand, Product } from "@/types/ecommerce";

interface CatalogApiResponse {
  connected?: boolean;
  schemaMissing?: boolean;
  products?: AdminProduct[];
  categories?: AdminCategory[];
  brands?: AdminBrand[];
  promotions?: AdminPromotion[];
  settings?: AdminSettings;
}

interface CatalogContextValue {
  isLiveConnected: boolean;
  products: Product[];
  categories: Category[];
  allCategories: Category[];
  brands: Brand[];
  allOfficialBrands: OfficialBrand[];
  promoItems: PromoItem[];
  adminProducts: AdminProduct[];
  adminPromotions: AdminPromotion[];
  settings: AdminSettings | null;
  getLiveProductBySlug: (slug: string) => AdminProduct | undefined;
}

const CatalogContext = createContext<CatalogContextValue | undefined>(undefined);

function mapAdminCategoryToStore(c: AdminCategory): Category {
  return {
    id: c.id,
    slug: c.slug,
    name: c.name,
    description: c.description,
    productCount: c.productCount,
    image: c.image,
    featured: c.featured,
    translations: c.translations,
  };
}

function mapAdminBrandToStore(b: AdminBrand, productCountByBrand: Map<string, number>): Brand {
  return {
    id: b.id,
    slug: b.slug,
    name: b.displayName,
    tagline: b.tagline,
    productCount: productCountByBrand.get(b.slug) ?? 0,
    featured: b.featured,
    translations: b.translations,
  };
}

function mapAdminProductToStore(p: AdminProduct): Product {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    brand: p.brand,
    brandSlug: p.brandSlug,
    categorySlug: p.categorySlug,
    categoryName: p.categoryName,
    priceDA: p.priceDA,
    originalPriceDA: p.originalPriceDA,
    monthlyPriceDA: p.monthlyPriceDA,
    discountPercent: p.discountPercent,
    badge: p.badge,
    badgeLabel: p.badgeLabel,
    rating: p.rating,
    reviewCount: p.reviewCount,
    image: p.image,
    inStock: p.inStock && p.stockQuantity > 0,
    brandOrigin: p.brandOrigin,
    warrantyType: p.warrantyType,
    warrantyDuration: p.warrantyDuration,
    warrantyUnit: p.warrantyUnit,
    warrantyMonths: p.warrantyMonths,
    isPromo: p.isPromo,
    highlights: p.highlights,
    translations: p.translations,
  };
}

export function CatalogProvider({ children }: { children: React.ReactNode }) {
  const [isLiveConnected, setIsLiveConnected] = useState(false);
  const [adminProducts, setAdminProducts] = useState<AdminProduct[]>([]);
  const [adminCategories, setAdminCategories] = useState<AdminCategory[]>([]);
  const [adminBrands, setAdminBrands] = useState<AdminBrand[]>([]);
  const [adminPromotions, setAdminPromotions] = useState<AdminPromotion[]>([]);
  const [settings, setSettings] = useState<AdminSettings | null>(null);

  useEffect(() => {
    let active = true;
    // Charge les paramètres locaux (ex: lien Google Maps modifié depuis /admin) comme fallback immédiat
    try {
      const localSnap = adminRepository.loadSnapshot();
      if (localSnap?.settings) {
        setSettings(localSnap.settings);
      }
    } catch {
      // Ignore storage errors
    }

    const handleStorage = () => {
      try {
        const localSnap = adminRepository.loadSnapshot();
        if (localSnap?.settings) setSettings(localSnap.settings);
      } catch {
        // Ignore storage errors
      }
    };
    window.addEventListener("storage", handleStorage);

    void (async () => {
      try {
        const res = await fetch("/api/catalog", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as CatalogApiResponse;
        if (!active || !data?.connected) return;

        setIsLiveConnected(true);
        if (Array.isArray(data.products) && data.products.length > 0) {
          setAdminProducts(data.products);
        }
        if (Array.isArray(data.categories) && data.categories.length > 0) {
          setAdminCategories(data.categories);
        }
        if (Array.isArray(data.brands) && data.brands.length > 0) {
          setAdminBrands(data.brands);
        }
        if (Array.isArray(data.promotions)) {
          setAdminPromotions(data.promotions);
        }
        if (data.settings) {
          setSettings(data.settings);
        }
      } catch {
        // Fallback silencieux sur le catalogue statique si Supabase est indisponible
      }
    })();

    return () => {
      active = false;
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const products = useMemo<Product[]>(() => {
    if (!isLiveConnected || adminProducts.length === 0) return PRODUCTS;
    return adminProducts.map(mapAdminProductToStore);
  }, [isLiveConnected, adminProducts]);

  const allCategories = useMemo<Category[]>(() => {
    if (!isLiveConnected || adminCategories.length === 0) return ALL_CATEGORIES;
    return adminCategories.map(mapAdminCategoryToStore);
  }, [isLiveConnected, adminCategories]);

  const categories = useMemo<Category[]>(() => {
    if (!isLiveConnected || adminCategories.length === 0) return CATEGORIES;
    const featured = adminCategories.filter((c) => c.featured);
    return (featured.length > 0 ? featured : adminCategories).map(mapAdminCategoryToStore);
  }, [isLiveConnected, adminCategories]);

  const allOfficialBrands = useMemo<OfficialBrand[]>(() => {
    if (!isLiveConnected || adminBrands.length === 0) return ALL_BRANDS;
    return adminBrands.map((b) => ({
      id: b.id,
      slug: b.slug,
      wordmark: b.wordmark,
      displayName: b.displayName,
      popular: b.popular,
      officialBadge: b.officialBadge,
      translations: b.translations,
      styleVariant: b.styleVariant,
    }));
  }, [isLiveConnected, adminBrands]);

  const promoItems = useMemo<PromoItem[]>(() => {
    if (!isLiveConnected || adminPromotions.length === 0) return PROMO_ITEMS;
    const validKeys: PromoCategoryKey[] = ["froid", "lavage", "cuisson", "climatisation", "tv"];
    return adminPromotions.map((pr) => ({
      id: pr.id,
      slug: pr.slug,
      brand: pr.brand,
      name: pr.title,
      promoPriceDA: pr.promoPriceDA,
      originalPriceDA: pr.originalPriceDA,
      discountPercent: pr.discountPercent,
      categoryKey: validKeys.includes(pr.categoryKey) ? pr.categoryKey : "froid",
      categoryName: pr.categoryName,
      stockLabel: pr.stockLabel,
      image: pr.image,
      highlights: pr.highlights,
    }));
  }, [isLiveConnected, adminPromotions]);

  const brands = useMemo<Brand[]>(() => {
    if (!isLiveConnected || adminBrands.length === 0) return BRANDS;
    const countMap = new Map<string, number>();
    for (const p of adminProducts) {
      countMap.set(p.brandSlug, (countMap.get(p.brandSlug) ?? 0) + 1);
    }
    const featured = adminBrands.filter((b) => b.featured);
    return (featured.length > 0 ? featured : adminBrands).map((b) =>
      mapAdminBrandToStore(b, countMap)
    );
  }, [isLiveConnected, adminBrands, adminProducts]);

  const productBySlug = useMemo(() => {
    const map = new Map<string, AdminProduct>();
    for (const p of adminProducts) {
      map.set(p.slug, p);
    }
    return map;
  }, [adminProducts]);

  const value = useMemo<CatalogContextValue>(
    () => ({
      isLiveConnected,
      products,
      categories,
      allCategories,
      brands,
      allOfficialBrands,
      promoItems,
      adminProducts,
      adminPromotions,
      settings,
      getLiveProductBySlug: (slug: string) => productBySlug.get(slug),
    }),
    [
      isLiveConnected,
      products,
      categories,
      allCategories,
      brands,
      allOfficialBrands,
      promoItems,
      adminProducts,
      adminPromotions,
      settings,
      productBySlug,
    ]
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog(): CatalogContextValue {
  const ctx = useContext(CatalogContext);
  if (!ctx) {
    return {
      isLiveConnected: false,
      products: PRODUCTS,
      categories: CATEGORIES,
      allCategories: ALL_CATEGORIES,
      brands: BRANDS,
      allOfficialBrands: ALL_BRANDS,
      promoItems: PROMO_ITEMS,
      adminProducts: [],
      adminPromotions: [],
      settings: null,
      getLiveProductBySlug: () => undefined,
    };
  }
  return ctx;
}

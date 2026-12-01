import { ALL_BRANDS, ALL_CATEGORIES, BRANDS, CATEGORIES } from "@/data/catalog";
import { PHONE_BRANDS } from "@/data/phoneBrands";
import { getAllSearchableProducts } from "@/data/productDetails";
import { hasAlgeria24MWarranty } from "@/data/warranty";
import type { Category, Product } from "@/types/ecommerce";

export interface SearchableBrand {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  href: string;
  searchTokens: string;
}

export interface SearchResultsBundle {
  categories: Category[];
  brands: SearchableBrand[];
  products: Product[];
}

export function normalizeSearchText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[-_'".,/]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const QUERY_SYNONYMS: [RegExp, string][] = [
  [/\bclim(s)?\b/g, "climatiseur climatiseurs"],
  [/\bfrigo(s)?\b/g, "refrigerateur refrigerateurs"],
  [/\btv\b/g, "televiseur televiseurs"],
  [/\btele\b/g, "televiseur televiseurs"],
  [/\bmachine a laver\b/g, "machines a laver"],
  [/\blave linge\b/g, "machines a laver"],
  [/\btelephone(s)?\b/g, "telephones smartphone"],
  [/\bsmartphone(s)?\b/g, "telephones"],
  [/\biphone(s)?\b/g, "apple iphone"],
  [/\bfour(s)?\b/g, "cuisiniere cuisinieres four"],
  [/\bmicro onde(s)?\b/g, "micro-ondes"],
  [/\brobot(s)?\b/g, "robots culinaires"],
];

function expandQueryVariants(normalizedQuery: string): string[] {
  const variants = new Set<string>([normalizedQuery]);
  if (normalizedQuery.endsWith("s") && normalizedQuery.length > 3) {
    variants.add(normalizedQuery.slice(0, -1));
  } else if (normalizedQuery.length > 2) {
    variants.add(`${normalizedQuery}s`);
  }

  for (const [pattern, replacement] of QUERY_SYNONYMS) {
    if (pattern.test(normalizedQuery)) {
      variants.add(normalizeSearchText(replacement));
    }
  }
  return Array.from(variants);
}

let cachedCategories: Category[] | null = null;
function getAllSearchableCategories(): Category[] {
  if (cachedCategories) return cachedCategories;
  const bySlug = new Map<string, Category>();
  for (const cat of [...ALL_CATEGORIES, ...CATEGORIES]) {
    if (!bySlug.has(cat.slug)) {
      bySlug.set(cat.slug, cat);
    }
  }
  cachedCategories = Array.from(bySlug.values());
  return cachedCategories;
}

let cachedBrands: SearchableBrand[] | null = null;
function getAllSearchableBrands(): SearchableBrand[] {
  if (cachedBrands) return cachedBrands;
  const list: SearchableBrand[] = [];
  const applianceSeen = new Set<string>();

  for (const b of ALL_BRANDS) {
    applianceSeen.add(b.slug);
    const featured = BRANDS.find((fb) => fb.slug === b.slug);
    list.push({
      id: b.id,
      slug: b.slug,
      name: b.displayName,
      subtitle:
        featured?.tagline ??
        (hasAlgeria24MWarranty(b.slug)
          ? "Disponible en Algérie • Garantie 24 mois"
          : "Électroménager certifié • Garantie 12 mois"),
      href: `/marques/${b.slug}`,
      searchTokens: normalizeSearchText(
        `${b.displayName} ${b.wordmark} ${b.slug} ${featured?.tagline ?? ""}`
      ),
    });
  }

  for (const fb of BRANDS) {
    if (applianceSeen.has(fb.slug)) continue;
    applianceSeen.add(fb.slug);
    list.push({
      id: fb.id,
      slug: fb.slug,
      name: fb.name,
      subtitle: fb.tagline,
      href: `/marques/${fb.slug}`,
      searchTokens: normalizeSearchText(`${fb.name} ${fb.slug} ${fb.tagline}`),
    });
  }

  for (const pb of PHONE_BRANDS) {
    list.push({
      id: pb.id,
      slug: pb.slug,
      name: pb.name,
      subtitle: `Téléphones • ${pb.tagline}`,
      href: `/categories/telephones/${pb.slug}`,
      searchTokens: normalizeSearchText(
        `${pb.name} ${pb.slug} ${pb.tagline} ${pb.flagshipModels}`
      ),
    });
  }

  cachedBrands = list;
  return list;
}

let cachedProducts: Product[] | null = null;
function getCachedProducts(): Product[] {
  if (!cachedProducts) {
    cachedProducts = getAllSearchableProducts();
  }
  return cachedProducts;
}

function matchesAnyVariant(haystack: string, variants: string[]): boolean {
  return variants.some((v) => {
    if (haystack.includes(v)) return true;
    const words = v.split(" ").filter((w) => w.length >= 2);
    return words.length > 1 && words.every((w) => haystack.includes(w));
  });
}

export function searchCatalog(rawQuery: string): SearchResultsBundle {
  const normalized = normalizeSearchText(rawQuery);
  if (!normalized) {
    return { categories: [], brands: [], products: [] };
  }

  const variants = expandQueryVariants(normalized);

  const categories = getAllSearchableCategories().filter((cat) => {
    const hay = normalizeSearchText(`${cat.name} ${cat.slug} ${cat.description}`);
    return matchesAnyVariant(hay, variants);
  });

  const brands = getAllSearchableBrands().filter((brand) =>
    matchesAnyVariant(brand.searchTokens, variants)
  );

  const products = getCachedProducts().filter((product) => {
    const hay = normalizeSearchText(
      `${product.name} ${product.brand} ${product.categoryName} ${product.categorySlug} ${product.highlights.join(" ")}`
    );
    return matchesAnyVariant(hay, variants);
  });

  return { categories, brands, products };
}

export function resolveDirectSearchRoute(rawQuery: string): string {
  const trimmed = rawQuery.trim();
  if (!trimmed) return "/categories";

  const normalized = normalizeSearchText(trimmed);
  const variants = expandQueryVariants(normalized);
  const { categories, brands, products } = searchCatalog(trimmed);

  // 1. Correspondance directe catégorie (ex: "climatiseurs", "climatiseur", "frigo", "tv")
  const exactCategory = categories.find((cat) => {
    const nName = normalizeSearchText(cat.name);
    const nSlug = normalizeSearchText(cat.slug);
    return variants.some((v) => v === nName || v === nSlug);
  });
  if (exactCategory) {
    return `/categories/${exactCategory.slug}`;
  }

  // 2. Correspondance directe marque (ex: "samsung", "lg", "bosch", "apple", "condor")
  const exactBrand = brands.find((brand) => {
    const nName = normalizeSearchText(brand.name);
    const nSlug = normalizeSearchText(brand.slug);
    return variants.some((v) => v === nName || v === nSlug || brand.searchTokens === v);
  });
  if (exactBrand) {
    return exactBrand.href;
  }

  // Cas particulier "iphone" -> marque Apple téléphones
  if (/^iphone(s)?$/.test(normalized)) {
    return "/categories/telephones/apple";
  }

  // 3. Un seul résultat catégorie ou une seule marque trouvée sans ambiguïté
  if (categories.length === 1 && brands.length === 0 && normalized.length >= 4) {
    return `/categories/${categories[0].slug}`;
  }
  if (brands.length === 1 && categories.length === 0 && normalized.length >= 3) {
    return brands[0].href;
  }

  // 4. Un seul produit précis trouvé
  if (products.length === 1 && categories.length === 0 && brands.length === 0) {
    return `/produits/${products[0].slug}`;
  }

  // 5. Sinon page complète des résultats de recherche
  return `/recherche?q=${encodeURIComponent(trimmed)}`;
}

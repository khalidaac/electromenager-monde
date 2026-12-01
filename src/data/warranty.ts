/**
 * Règles de garantie selon la présence officielle des marques en Algérie.
 * La garantie constructeur de 24 mois s'applique uniquement aux marques
 * disposant d'une représentation / réseau SAV officiel en Algérie.
 * Les autres marques (importation, petit électroménager ou sans réseau SAV 24 mois local)
 * disposent d'une garantie de 12 mois.
 */
export const ALGERIA_OFFICIAL_24M_BRANDS = new Set<string>([
  "condor",
  "iris",
  "brandt",
  "samsung",
  "samsung-galaxy",
  "lg",
  "lg-electronics",
  "beko",
  "hisense",
  "tcl",
  "midea",
  "haier",
  "bosch",
  "whirlpool",
  "toshiba",
  "xiaomi",
  "redmi",
  "oppo",
  "realme",
  "honor",
]);

function normalizeBrandKey(brandSlugOrName: string): string {
  return brandSlugOrName
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-");
}

export function hasAlgeria24MWarranty(brandSlugOrName: string): boolean {
  const key = normalizeBrandKey(brandSlugOrName);
  if (ALGERIA_OFFICIAL_24M_BRANDS.has(key)) return true;
  // Vérifie par préfixe (ex: "LG ELECTRONICS" -> "lg", "Condor Electronics" -> "condor")
  const firstToken = key.split("-")[0];
  return ALGERIA_OFFICIAL_24M_BRANDS.has(firstToken);
}

export function getBrandWarrantyMonths(brandSlugOrName: string): 24 | 12 {
  return hasAlgeria24MWarranty(brandSlugOrName) ? 24 : 12;
}

export function getWarrantyBadgeText(
  brandSlugOrName: string,
  explicitMonths?: number
): string {
  const months = explicitMonths ?? getBrandWarrantyMonths(brandSlugOrName);
  return months >= 24 ? "Garantie Officielle 24 Mois (Algérie)" : `Garantie ${months} Mois`;
}

export function getWarrantyShortText(
  brandSlugOrName: string,
  explicitMonths?: number
): string {
  const months = explicitMonths ?? getBrandWarrantyMonths(brandSlugOrName);
  return `${months} mois`;
}

export const ALGERIA_WARRANTY_NOTE =
  "Garantie 24 mois pour les marques officiellement disponibles en Algérie (Condor, Iris, Samsung, LG, Brandt, Beko, Hisense, TCL, Bosch, Midea, Haier…) et 12 mois pour les autres marques.";

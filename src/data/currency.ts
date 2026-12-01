export const DEFAULT_EUR_TO_DA_RATE = 245;

export type LocalOrIntlPaymentMethod =
  | "baridimob"
  | "edahabia"
  | "visa"
  | "paypal"
  | "cod";

export type PrepaymentMethod = "baridimob" | "edahabia" | "visa" | "paypal";

export function isEuroPaymentMethod(method?: string | null): boolean {
  return method === "visa" || method === "paypal";
}

export function convertDAToEUR(amountDA: number, rateDA = DEFAULT_EUR_TO_DA_RATE): number {
  if (!Number.isFinite(amountDA) || amountDA <= 0 || rateDA <= 0) return 0;
  return Math.round((amountDA / rateDA) * 100) / 100;
}

export function formatPriceEURFromDA(
  amountDA: number,
  rateDA = DEFAULT_EUR_TO_DA_RATE
): string {
  const eur = convertDAToEUR(amountDA, rateDA);
  return formatEUR(eur);
}

export function formatEUR(amountEUR: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amountEUR);
}

export function getPaymentMethodLabel(method?: string): string {
  switch (method) {
    case "baridimob":
      return "BaridiMob / CCP";
    case "edahabia":
      return "Carte Edahabia";
    case "visa":
      return "Carte Visa (International • EUR)";
    case "paypal":
      return "PayPal (International • EUR)";
    case "cod":
      return "Espèces à la livraison (COD)";
    case "cod_cash":
      return "Espèces au livreur";
    case "cod_baridimob":
      return "BaridiMob devant le livreur";
    case "cod_edahabia":
      return "Edahabia devant le livreur";
    case "cod_visa":
      return "Carte Visa (Étranger • EUR)";
    case "cod_paypal":
      return "PayPal (Étranger • EUR)";
    default:
      return "Non précisé";
  }
}

export function validatePhoneOrInternational(
  phone: string,
  allowInternational: boolean
): boolean {
  const cleaned = phone.replace(/[\s.-]/g, "");
  if (/^(0[567]\d{8}|02\d{7}|\+213[567]\d{8})$/.test(cleaned)) {
    return true;
  }
  if (allowInternational && /^\+?\d{8,15}$/.test(cleaned)) {
    return true;
  }
  return false;
}

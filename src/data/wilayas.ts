import type { CartItem } from "@/types/ecommerce";

export const DEFAULT_WILAYA = "16 - Alger (Stock Central)";

export const WILAYAS_ALGERIE: string[] = [
  "01 - Adrar",
  "02 - Chlef",
  "03 - Laghouat",
  "04 - Oum El Bouaghi",
  "05 - Batna",
  "06 - Béjaïa",
  "07 - Biskra",
  "08 - Béchar",
  "09 - Blida",
  "10 - Bouira",
  "11 - Tamanrasset",
  "12 - Tébessa",
  "13 - Tlemcen",
  "14 - Tiaret",
  "15 - Tizi Ouzou",
  DEFAULT_WILAYA,
  "17 - Djelfa",
  "18 - Jijel",
  "19 - Sétif",
  "20 - Saïda",
  "21 - Skikda",
  "22 - Sidi Bel Abbès",
  "23 - Annaba",
  "24 - Guelma",
  "25 - Constantine",
  "26 - Médéa",
  "27 - Mostaganem",
  "28 - M'Sila",
  "29 - Mascara",
  "30 - Ouargla",
  "31 - Oran",
  "32 - El Bayadh",
  "33 - Illizi",
  "34 - Bordj Bou Arréridj",
  "35 - Boumerdès",
  "36 - El Tarf",
  "37 - Tindouf",
  "38 - Tissemsilt",
  "39 - El Oued",
  "40 - Khenchela",
  "41 - Souk Ahras",
  "42 - Tipaza",
  "43 - Mila",
  "44 - Aïn Defla",
  "45 - Naâma",
  "46 - Aïn Témouchent",
  "47 - Ghardaïa",
  "48 - Relizane",
  "49 - Timimoun",
  "50 - Bordj Badji Mokhtar",
  "51 - Ouled Djellal",
  "52 - Béni Abbès",
  "53 - In Salah",
  "54 - In Guezzam",
  "55 - Touggourt",
  "56 - Djanet",
  "57 - El M'Ghair",
  "58 - El Meniaa",
];

export const BARIDIMOB_OFFICIAL_ACCOUNT = {
  rip: "00799999000123456789",
  cle: "45",
  holder: "SARL Électroménager Monde Algérie",
  institution: "Compte d'entreprise certifié Algérie Poste",
  whatsappDisplay: "0793 72 26 48",
  whatsappHref: "https://wa.me/213793722648",
};

export const STORE_SOCIAL_LINKS = {
  instagramUrl: "https://www.instagram.com/electromenager_monde_23?hvrq=MW8yNmdqb3BxY3Y3ag==",
  facebookUrl: "https://www.facebook.com/share/1KjzvSYZqP/?mibextid=wwXIfr",
};

export const STORE_LOCATION = {
  googleMapsUrl: "https://maps.app.goo.gl/QZPpdd8UsUqXetWh6?g_st=it",
  googleMapsEmbedQuery: "VPWX+25J Bouzred hocin rue 84, Annaba",
};

export function formatWilayaShort(wilaya: string): string {
  return wilaya.replace(/\s*\([^)]*\)\s*/g, "").trim();
}

const ADVANCE_PER_UNIT_DA = 25000;

export function computeAdvanceDeposit(item: CartItem): number {
  const unitPrice = item.product.priceDA;
  const depositPerUnit =
    unitPrice > ADVANCE_PER_UNIT_DA
      ? ADVANCE_PER_UNIT_DA
      : Math.round((unitPrice * 0.25) / 500) * 500;
  return depositPerUnit * item.quantity;
}

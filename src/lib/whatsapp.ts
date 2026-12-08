import type { AppLocale } from "@/i18n/routing";

export const WHATSAPP_NUMBER_DISPLAY = "0793 72 26 48";
export const WHATSAPP_INTERNATIONAL_NUMBER = "213793722648";
export const WHATSAPP_BASE_URL = `https://wa.me/${WHATSAPP_INTERNATIONAL_NUMBER}`;

export type WhatsAppOrderStage =
  | "cart"
  | "checkout_cash"
  | "checkout_advance"
  | "checkout_facilite";

/**
 * Generates an official wa.me link using the Algerian international format (+213).
 */
export function buildWhatsAppUrl(message?: string): string {
  const trimmed = message?.trim();
  if (!trimmed) return WHATSAPP_BASE_URL;
  return `${WHATSAPP_BASE_URL}?text=${encodeURIComponent(trimmed)}`;
}

/**
 * Generates the default general assistance WhatsApp URL localized by language.
 */
export function buildSupportWhatsAppUrl(locale: AppLocale): string {
  const messageByLocale: Record<AppLocale, string> = {
    fr: "Bonjour Électroménager Monde, j'ai besoin d'aide concernant vos produits ou commandes.",
    en: "Hello Électroménager Monde, I need help regarding your products or orders.",
    ar: "مرحباً إلكتروميناجي موند، أحتاج إلى مساعدة بخصوص منتجاتكم أو الطلبات.",
  };

  return buildWhatsAppUrl(messageByLocale[locale] ?? messageByLocale.fr);
}

/**
 * Generates a product-specific WhatsApp URL with the product name pre-filled.
 */
export function buildProductWhatsAppUrl(
  productName: string,
  locale: AppLocale
): string {
  const cleanName = productName.trim();
  const messageByLocale: Record<AppLocale, string> = {
    fr: `Bonjour, je souhaite avoir plus d'informations sur le produit ${cleanName}.`,
    en: `Hello, I would like more information about the product ${cleanName}.`,
    ar: `مرحباً، أود الحصول على مزيد من المعلومات حول المنتج ${cleanName}.`,
  };

  return buildWhatsAppUrl(messageByLocale[locale] ?? messageByLocale.fr);
}

/**
 * Generates an order-context WhatsApp URL for cart and checkout validation flows.
 */
export function buildOrderHelpWhatsAppUrl({
  locale,
  stage,
  items,
  totalLabel,
  wilaya,
}: {
  locale: AppLocale;
  stage: WhatsAppOrderStage;
  items?: Array<{ name: string; quantity: number }>;
  totalLabel?: string;
  wilaya?: string;
}): string {
  const stageLabels: Record<AppLocale, Record<WhatsAppOrderStage, string>> = {
    fr: {
      cart: "mon panier",
      checkout_cash: "la validation de ma commande (Formule 1 — Cash)",
      checkout_advance: "la validation de ma commande (Formule 2 — Avance libre)",
      checkout_facilite: "la validation de ma commande (Formule 3 — Facilité 3 mois)",
    },
    en: {
      cart: "my cart",
      checkout_cash: "my Cash order checkout (Formula 1)",
      checkout_advance: "my Advance order checkout (Formula 2)",
      checkout_facilite: "my 3-Month Plan checkout (Formula 3)",
    },
    ar: {
      cart: "سلة التسوق الخاصة بي",
      checkout_cash: "تأكيد طلبيتي نقداً (الصيغة 1)",
      checkout_advance: "تأكيد طلبيتي مع تسبيق (الصيغة 2)",
      checkout_facilite: "تأكيد طلبيتي بالتقسيط لـ 3 أشهر (الصيغة 3)",
    },
  };

  const formattedItems = (items ?? [])
    .filter((item) => item.name.trim().length > 0 && item.quantity > 0)
    .slice(0, 5)
    .map((item) => `${item.quantity}x ${item.name.trim()}`)
    .join(", ");

  const extraCount = (items?.length ?? 0) > 5 ? (items!.length - 5) : 0;

  if (locale === "en") {
    const parts = [
      `Hello Électroménager Monde, I need assistance with ${stageLabels.en[stage]}.`,
    ];
    if (formattedItems) {
      parts.push(
        `Items: ${formattedItems}${extraCount > 0 ? ` (+${extraCount} more)` : ""}.`
      );
    }
    if (totalLabel) parts.push(`Total amount: ${totalLabel}.`);
    if (wilaya) parts.push(`Delivery Wilaya: ${wilaya}.`);
    return buildWhatsAppUrl(parts.join(" "));
  }

  if (locale === "ar") {
    const parts = [
      `مرحباً إلكتروميناجي موند، أحتاج إلى مساعدة بخصوص ${stageLabels.ar[stage]}.`,
    ];
    if (formattedItems) {
      parts.push(
        `المنتجات: ${formattedItems}${extraCount > 0 ? ` (+${extraCount} أخرى)` : ""}.`
      );
    }
    if (totalLabel) parts.push(`المبلغ الإجمالي: ${totalLabel}.`);
    if (wilaya) parts.push(`ولاية التوصيل: ${wilaya}.`);
    return buildWhatsAppUrl(parts.join(" "));
  }

  const parts = [
    `Bonjour Électroménager Monde, j'ai besoin d'aide concernant ${stageLabels.fr[stage]}.`,
  ];
  if (formattedItems) {
    parts.push(
      `Articles : ${formattedItems}${extraCount > 0 ? ` (+${extraCount} autre(s))` : ""}.`
    );
  }
  if (totalLabel) parts.push(`Montant total : ${totalLabel}.`);
  if (wilaya) parts.push(`Wilaya de livraison : ${wilaya}.`);
  return buildWhatsAppUrl(parts.join(" "));
}

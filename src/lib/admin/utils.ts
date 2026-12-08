import { formatPriceDA } from "@/data/catalog";
import { resolveProductWarranty } from "@/data/warranty";
import { getPaymentMethodLabel, formatPriceEURFromDA } from "@/data/currency";
import { formatWilayaShort } from "@/data/wilayas";
import type { PurchaseFormula } from "@/types/ecommerce";
import type {
  AdminOrder,
  AdminOrderStatus,
  AdminPaymentStatus,
  AdminProduct,
  AdminSettings,
} from "./types";

export function formatDA(amount: number): string {
  return formatPriceDA(Math.round(amount));
}

export function formatDateFR(iso: string, withTime = false): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  if (withTime) {
    return date.toLocaleString("fr-FR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }
  return date.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function slugifyFR(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const ORDER_STATUS_META: Record<
  AdminOrderStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  en_attente: {
    label: "En attente",
    badgeClass: "border-amber-200 bg-amber-50 text-amber-800",
    dotClass: "bg-amber-500",
  },
  confirmee: {
    label: "Confirmée",
    badgeClass: "border-sky-200 bg-sky-50 text-sky-800",
    dotClass: "bg-sky-500",
  },
  en_preparation: {
    label: "En préparation",
    badgeClass: "border-indigo-200 bg-indigo-50 text-indigo-800",
    dotClass: "bg-indigo-500",
  },
  expediee: {
    label: "Expédiée",
    badgeClass: "border-violet-200 bg-violet-50 text-violet-800",
    dotClass: "bg-violet-500",
  },
  livree: {
    label: "Livrée",
    badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-800",
    dotClass: "bg-emerald-500",
  },
  annulee: {
    label: "Annulée",
    badgeClass: "border-rose-200 bg-rose-50 text-rose-800",
    dotClass: "bg-rose-500",
  },
};

export const PAYMENT_STATUS_META: Record<
  AdminPaymentStatus,
  { label: string; badgeClass: string }
> = {
  en_attente: {
    label: "En attente",
    badgeClass: "border-amber-200 bg-amber-50 text-amber-800",
  },
  partiel: {
    label: "Partiel (Avance)",
    badgeClass: "border-sky-200 bg-sky-50 text-sky-800",
  },
  paye: {
    label: "Payé intégralement",
    badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-800",
  },
  rembourse: {
    label: "Remboursé",
    badgeClass: "border-slate-200 bg-slate-100 text-slate-700",
  },
};

export const FORMULA_META: Record<
  PurchaseFormula,
  { shortLabel: string; label: string; badgeClass: string; description: string }
> = {
  1: {
    shortLabel: "Formule 1 • Cash",
    label: "Achat Normal (Cash / BaridiMob)",
    badgeClass: "border-slate-200 bg-slate-100 text-[#0B1528]",
    description: "Paiement à la livraison ou virement BaridiMob intégral",
  },
  2: {
    shortLabel: "Formule 2 • Avance",
    label: "Achat avec Avance BaridiMob",
    badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-800",
    description: "Acompte BaridiMob versé + solde payé à la livraison",
  },
  3: {
    shortLabel: "Formule 3 • Facilité 3m",
    label: "Facilité 3 mois (0 % intérêt)",
    badgeClass: "border-teal-200 bg-teal-50 text-teal-800",
    description: "Paiement échelonné sur 3 mois sans intérêt (échéance 90j)",
  },
};

export function getStockLevel(product: AdminProduct): "ok" | "low" | "out" {
  if (!product.inStock || product.stockQuantity <= 0) return "out";
  if (product.stockQuantity <= product.lowStockThreshold) return "low";
  return "ok";
}

export function normalizeAlgerianPhoneForWhatsApp(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, "");
  if (digits.startsWith("+213")) return digits.slice(1);
  if (digits.startsWith("213")) return digits;
  if (digits.startsWith("0")) return `213${digits.slice(1)}`;
  return `213${digits}`;
}

export function buildAdminWhatsAppUrl(order: AdminOrder, customText?: string): string {
  const phoneIntl = normalizeAlgerianPhoneForWhatsApp(order.customer.phone);
  const formulaLabel = FORMULA_META[order.formula].shortLabel;
  const defaultMsg = [
    `Bonjour ${order.customer.fullName},`,
    `Ici le service client Électroménager Monde concernant votre commande ${order.reference}.`,
    `• Formule : ${formulaLabel}`,
    `• Statut actuel : ${ORDER_STATUS_META[order.status].label}`,
    `• Montant total : ${formatDA(order.totalDA)}`,
    order.remainingDA > 0 ? `• Reste à régler : ${formatDA(order.remainingDA)}` : "",
    `• Wilaya : ${formatWilayaShort(order.customer.wilaya)}`,
  ]
    .filter(Boolean)
    .join("\n");

  return `https://wa.me/${phoneIntl}?text=${encodeURIComponent(customText || defaultMsg)}`;
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function printOrderInvoice(order: AdminOrder, settings: AdminSettings): boolean {
  if (typeof window === "undefined") return false;
  const popup = window.open("", "_blank", "width=900,height=980");
  if (!popup) return false;

  const formulaInfo = FORMULA_META[order.formula];
  const rowsHtml = order.items
    .map((item) => {
      const subtotal = item.product.priceDA * item.quantity;
      const colorBadge = item.selectedColor ? ` (${escapeHtml(item.selectedColor)})` : "";
      const wInfo = resolveProductWarranty(item.product, "fr");
      return `
        <tr>
          <td>
            <strong>${escapeHtml(item.product.name)}</strong>${colorBadge}<br/>
            <span class="muted">${escapeHtml(item.product.brand)} • ${escapeHtml(wInfo.originLabel)} • ${escapeHtml(wInfo.badgeLabel)}</span>
          </td>
          <td class="right">${item.quantity}</td>
          <td class="right">${escapeHtml(formatDA(item.product.priceDA))}</td>
          <td class="right"><strong>${escapeHtml(formatDA(subtotal))}</strong></td>
        </tr>
      `;
    })
    .join("");

  const paymentMethodDetail =
    order.formula === 1
      ? getPaymentMethodLabel(order.cashPaymentMethod ?? "cod")
      : order.formula === 2
        ? `Avance ${getPaymentMethodLabel(order.advancePaymentMethod ?? "baridimob")} + Solde (${getPaymentMethodLabel(order.balanceMethod ?? "cod_cash")})`
        : `Facilité 3 mois 0 %${order.dueDateLabel ? ` • Échéance : ${order.dueDateLabel}` : ""}`;

  const eurNote =
    order.currency === "EUR"
      ? ` (Équivalent EUR : ${formatPriceEURFromDA(order.totalDA)})`
      : "";

  const html = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <title>Facture ${escapeHtml(order.reference)} - ${escapeHtml(settings.storeName)}</title>
  <style>
    * { box-sizing: border-box; }
    body { font-family: "Segoe UI", Arial, sans-serif; color: #0f172a; margin: 0; padding: 32px; background: #fff; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #0B1528; padding-bottom: 20px; margin-bottom: 24px; }
    .brand-title { font-size: 22px; font-weight: 800; color: #0B1528; margin: 0; }
    .brand-accent { color: #059669; }
    .muted { color: #64748b; font-size: 12px; }
    .invoice-box { text-align: right; }
    .invoice-title { font-size: 20px; font-weight: 800; color: #0B1528; margin: 0 0 6px; }
    .pill { display: inline-block; padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 700; background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; margin-bottom: 24px; }
    .card { border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px; background: #f8fafc; }
    .card h4 { margin: 0 0 8px; font-size: 11px; text-transform: uppercase; letter-spacing: .06em; color: #475569; }
    .card p { margin: 3px 0; font-size: 13px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
    th { text-align: left; font-size: 11px; text-transform: uppercase; letter-spacing: .05em; color: #475569; background: #f1f5f9; padding: 10px 12px; border-bottom: 1px solid #cbd5e1; }
    td { padding: 12px; border-bottom: 1px solid #e2e8f0; font-size: 13px; vertical-align: top; }
    .right { text-align: right; }
    .totals { width: 340px; margin-left: auto; border: 1px solid #cbd5e1; border-radius: 10px; padding: 14px; background: #f8fafc; }
    .total-row { display: flex; justify-content: space-between; margin: 6px 0; font-size: 13px; }
    .total-row.grand { border-top: 1px solid #cbd5e1; padding-top: 10px; margin-top: 10px; font-size: 16px; font-weight: 800; color: #0B1528; }
    .footer { margin-top: 32px; padding-top: 16px; border-top: 1px dashed #cbd5e1; font-size: 11px; color: #64748b; display: flex; justify-content: space-between; gap: 16px; }
    @media print { body { padding: 16px; } .no-print { display: none; } }
  </style>
</head>
<body>
  <div className="header">
    <div style="display:flex;align-items:center;gap:14px;">
      <img src="https://ik.imagekit.io/vcnui50e1l/images/logo-em.png" alt="Logo Électroménager Monde" style="height:48px;width:auto;object-fit:contain;" />
      <div>
        <h1 class="brand-title">${escapeHtml(settings.storeName)} <span class="brand-accent">Algérie</span></h1>
        <p class="muted">${escapeHtml(settings.legalName)}</p>
        <p class="muted">${escapeHtml(settings.address)}</p>
        <p class="muted">Tél : ${escapeHtml(settings.phone)} • Email : ${escapeHtml(settings.email)}</p>
      </div>
    </div>
    <div class="invoice-box">
      <div class="invoice-title">FACTURE N° ${escapeHtml(order.reference)}</div>
      <div class="muted">Date : ${escapeHtml(formatDateFR(order.createdAtISO, true))}</div>
      <div style="margin-top:8px;"><span class="pill">${escapeHtml(ORDER_STATUS_META[order.status].label)}</span></div>
    </div>
  </div>

  <div class="grid">
    <div class="card">
      <h4>Client &amp; Livraison</h4>
      <p><strong>${escapeHtml(order.customer.fullName)}</strong></p>
      <p>Téléphone : ${escapeHtml(order.customer.phone)}</p>
      ${order.customer.email ? `<p>Email : ${escapeHtml(order.customer.email)}</p>` : ""}
      <p>Wilaya : ${escapeHtml(order.customer.wilaya)}</p>
      <p>Commune / Adresse : ${escapeHtml(order.customer.commune)} — ${escapeHtml(order.customer.address)}</p>
    </div>
    <div class="card">
      <h4>Formule &amp; Règlement</h4>
      <p><strong>${escapeHtml(formulaInfo.label)}</strong></p>
      <p>Mode : ${escapeHtml(paymentMethodDetail)}</p>
      <p>Statut paiement : ${escapeHtml(PAYMENT_STATUS_META[order.paymentStatus].label)}</p>
      ${order.baridimobRef ? `<p>Réf. BaridiMob : ${escapeHtml(order.baridimobRef)}</p>` : ""}
      ${order.edahabiaPayer ? `<p>Carte Edahabia : •••• ${escapeHtml(order.edahabiaPayer.cardLast4)} (${escapeHtml(order.edahabiaPayer.holderName)})</p>` : ""}
      ${order.internationalPayer ? `<p>${order.internationalPayer.method === "paypal" ? "PayPal" : "Carte Visa"} : ${escapeHtml(order.internationalPayer.holderName)} (${escapeHtml(order.internationalPayer.email)})${order.internationalPayer.cardLast4 ? ` • •••• ${escapeHtml(order.internationalPayer.cardLast4)}` : ""}${order.internationalPayer.transactionRef ? ` • Réf : ${escapeHtml(order.internationalPayer.transactionRef)}` : ""}</p>` : ""}
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th>Désignation</th>
        <th class="right">Qté</th>
        <th class="right">Prix unitaire</th>
        <th class="right">Total</th>
      </tr>
    </thead>
    <tbody>
      ${rowsHtml}
    </tbody>
  </table>

  <div class="totals">
    <div class="total-row"><span>Total commande (TTC)</span><span>${escapeHtml(formatDA(order.totalDA))}${escapeHtml(eurNote)}</span></div>
    <div class="total-row"><span>Montant déjà réglé</span><span>${escapeHtml(formatDA(order.paidDA))}</span></div>
    <div class="total-row grand"><span>Reste à payer</span><span>${escapeHtml(formatDA(order.remainingDA))}</span></div>
  </div>

  <div class="footer">
    <div>
      <strong>Garantie des marques locales : 24 mois • Marques importées : garantie de marche de 24 heures</strong><br/>
      Compte BaridiMob officiel : RIP ${escapeHtml(settings.baridimobRip)} (Clé ${escapeHtml(settings.baridimobCle)})
    </div>
    <div style="text-align:right;">
      Merci pour votre confiance.<br/>
      Document généré depuis le Back-Office ${escapeHtml(settings.storeName)}.
    </div>
  </div>
  <script>window.onload = function(){ window.print(); };</script>
</body>
</html>`;

  popup.document.open();
  popup.document.write(html);
  popup.document.close();
  return true;
}

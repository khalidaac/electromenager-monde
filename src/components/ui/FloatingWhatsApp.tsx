"use client";

import React from "react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { useStore } from "@/context/StoreContext";
import { buildSupportWhatsAppUrl } from "@/lib/whatsapp";
import { WhatsAppIcon } from "./WhatsAppIcon";

/**
 * Global floating WhatsApp customer-support button anchored at the bottom-right corner
 * across all storefront routes, lifting cleanly above mobile sticky CTAs on product pages.
 */
export function FloatingWhatsApp() {
  const t = useTranslations("Common");
  const locale = useLocale() as AppLocale;
  const pathname = usePathname();
  const { isCartOpen, isFavoritesOpen } = useStore();

  const isProductPage = pathname?.startsWith("/produits/");
  const isOverlayOpen = isCartOpen || isFavoritesOpen;
  const tooltipText = t("whatsappFloatingTooltip");
  const href = buildSupportWhatsAppUrl(locale);

  return (
    <div
      className={`fixed right-4 sm:right-6 z-40 transition-all duration-200 ${
        isProductPage ? "bottom-20 lg:bottom-6" : "bottom-5 sm:bottom-6"
      } ${isOverlayOpen ? "pointer-events-none opacity-0 scale-90" : "opacity-100 scale-100"}`}
    >
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={tooltipText}
        title={tooltipText}
        className="group relative flex h-13 w-13 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_8px_24px_rgba(37,211,102,0.42)] ring-2 ring-white transition-all duration-200 hover:scale-105 hover:bg-[#1EBE5D] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#25D366]/45 sm:h-14 sm:w-14"
      >
        <span
          aria-hidden="true"
          className="whatsapp-pulse-ring pointer-events-none absolute inset-0 rounded-full bg-[#25D366]"
        />

        <span
          dir={locale === "ar" ? "rtl" : "ltr"}
          className="pointer-events-none absolute right-full mr-3 hidden items-center rounded-xl border border-white/10 bg-[#0B1528] px-3.5 py-2 text-xs font-semibold whitespace-nowrap text-white shadow-xl opacity-0 translate-x-1.5 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 md:flex"
        >
          {tooltipText}
          <span
            aria-hidden="true"
            className="absolute -right-1.5 top-1/2 h-3 w-3 -translate-y-1/2 rotate-45 border-r border-t border-white/10 bg-[#0B1528]"
          />
        </span>

        <WhatsAppIcon className="relative z-10 h-7 w-7 sm:h-7.5 sm:w-7.5" />
      </a>
    </div>
  );
}

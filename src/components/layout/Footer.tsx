"use client";

import React from "react";
import { useTranslations } from "next-intl";
import {
  MapPin,
  Phone,
  Mail,
  MessageCircle,
  Headphones,
  ChevronRight,
  ExternalLink,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import { STORE_LOCATION, STORE_SOCIAL_LINKS } from "@/data/wilayas";
import { useCatalog } from "@/context/CatalogContext";
import { Logo } from "./Logo";

export function Footer() {
  const t = useTranslations("Footer");
  const { settings } = useCatalog();
  const mapsUrl = settings?.googleMapsUrl?.trim() || STORE_LOCATION.googleMapsUrl;
  const displayAddress = settings?.address?.trim() || t("address");

  return (
    <footer id="contact" className="bg-[#0B1528] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Colonne 1 : Marque & Coordonnées */}
          <div className="lg:col-span-4 space-y-5">
            <Logo variant="dark" showTagline={false} showImage={false} />
            <p className="text-sm leading-relaxed text-slate-400">
              {t("description")}
            </p>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2.5 text-slate-300">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <div className="space-y-1">
                  <span className="block">{displayAddress}</span>
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400 hover:text-emerald-300 hover:underline transition-colors"
                  >
                    <span>{t("viewOnMaps")}</span>
                    <ExternalLink className="h-3 w-3 shrink-0" />
                  </a>
                </div>
              </li>
              <li className="flex items-center gap-2.5 text-slate-300">
                <Phone className="h-4 w-4 shrink-0 text-emerald-400" />
                <a
                  href="tel:+213793722648"
                  dir="ltr"
                  className="hover:text-white transition-colors"
                >
                  0793 72 26 48
                </a>
              </li>
              <li className="flex items-center gap-2.5 text-slate-300">
                <Mail className="h-4 w-4 shrink-0 text-emerald-400" />
                <a
                  href="mailto:electromenagermonde@gmail.com"
                  dir="ltr"
                  className="hover:text-white transition-colors"
                >
                  electromenagermonde@gmail.com
                </a>
              </li>
            </ul>

            <div className="pt-1">
              <p className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {t("followUs")}
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={STORE_SOCIAL_LINKS.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t("facebookLabel")}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2 text-xs font-semibold text-white transition-colors hover:border-[#1877F2]/60 hover:bg-[#1877F2]/15"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                    className="h-4 w-4 text-[#1877F2]"
                  >
                    <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12Z" />
                  </svg>
                  <span>{t("facebookLabel")}</span>
                </a>

                <a
                  href={STORE_SOCIAL_LINKS.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t("instagramLabel")}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2 text-xs font-semibold text-white transition-colors hover:border-pink-500/60 hover:bg-pink-500/15"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="h-4 w-4 text-pink-400"
                  >
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                  <span>{t("instagramLabel")}</span>
                </a>
              </div>
            </div>
          </div>

          {/* Colonne 2 : Navigation */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              {t("navigationTitle")}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                { label: t("navHome"), href: "/" },
                { label: t("navCategories"), href: "/categories" },
                { label: t("navBrands"), href: "/marques" },
                { label: t("navPromos"), href: "/promotions" },
                { label: t("navInstallments"), href: "/commander/facilite" },
                { label: t("navTracking"), href: "/suivi-commande" },
              ].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-1.5 text-slate-400 transition-colors hover:text-emerald-400"
                  >
                    <ChevronRight className="h-3.5 w-3.5 text-slate-600 rtl:rotate-180" />
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Colonne 3 : Informations & Services */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              {t("infoTitle")}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                { label: t("infoGuarantee"), href: "/#engagements" },
                { label: t("infoDelivery"), href: "/#engagements" },
                { label: t("infoConditions"), href: "/commander/facilite" },
                { label: t("infoCod"), href: "/commander/cash" },
                { label: t("infoSav"), href: "/#engagements" },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-1.5 text-slate-400 transition-colors hover:text-emerald-400"
                  >
                    <ChevronRight className="h-3.5 w-3.5 text-slate-600 rtl:rotate-180" />
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Colonne 4 : Assistance directe */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              {t("supportTitle")}
            </h3>
            <p className="mt-4 text-xs leading-relaxed text-slate-400">
              {t("supportDesc")}
            </p>
            <div className="mt-4 space-y-2.5">
              <a
                href="https://wa.me/213793722648"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.05] px-3.5 py-2.5 text-xs font-semibold text-white transition-colors hover:border-emerald-500/40 hover:bg-white/[0.09]"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-400">
                  <MessageCircle className="h-4 w-4" />
                </span>
                <span>{t("whatsappCta")}</span>
              </a>
              <a
                href="tel:+213793722648"
                className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.05] px-3.5 py-2.5 text-xs font-semibold text-white transition-colors hover:border-emerald-500/40 hover:bg-white/[0.09]"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-400">
                  <Headphones className="h-4 w-4" />
                </span>
                <span>{t("callCta")}</span>
              </a>
            </div>
          </div>
        </div>

        {/* Moyens de paiement acceptés */}
        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center">
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">
            {t("acceptedPayments")}
          </h3>
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            {[
              {
                id: "baridimob",
                src: "/images/baridimob.jpg",
                alt: "BaridiMob",
              },
              {
                id: "edahabia",
                src: "/images/cib-edahabia.png",
                alt: "Edahabia (Algérie Poste)",
              },
              {
                id: "paypal",
                src: "/images/paypal.png",
                alt: "PayPal",
              },
              {
                id: "visa",
                src: "/images/visa.png",
                alt: "Visa",
              },
            ].map((method) => (
              <img
                key={method.id}
                src={method.src}
                alt={method.alt}
                className="h-9 w-auto rounded-md object-contain sm:h-10"
                loading="lazy"
              />
            ))}
          </div>
        </div>

        {/* Barre inférieure */}
        <div className="mt-6 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>{t("copyright", { year: new Date().getFullYear() })}</p>
          <div className="flex flex-wrap items-center gap-4">
            <span>{t("codLabel")}</span>
            <span className="text-slate-600">•</span>
            <span>{t("easyLabel")}</span>
            <span className="text-slate-600">•</span>
            <span className="text-emerald-400 font-medium">{t("algeria58")}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

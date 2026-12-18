"use client";

import React from "react";
import { useLocale, useTranslations } from "next-intl";
import { ExternalLink, MapPin, Navigation, Phone } from "lucide-react";
import { BARIDIMOB_OFFICIAL_ACCOUNT, STORE_LOCATION } from "@/data/wilayas";
import { useCatalog } from "@/context/CatalogContext";

function resolveMapEmbedQuery(
  googleMapsUrl: string | undefined,
  address: string | undefined
): string {
  const cleanUrl = googleMapsUrl?.trim() ?? "";
  if (cleanUrl && cleanUrl !== STORE_LOCATION.googleMapsUrl) {
    // Extrait les coordonnées @lat,lng ou le paramètre ?q= si présents dans l'URL Google Maps
    const coordMatch = cleanUrl.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
    if (coordMatch) {
      return `${coordMatch[1]},${coordMatch[2]}`;
    }
    try {
      const parsed = new URL(cleanUrl);
      const q = parsed.searchParams.get("q") || parsed.searchParams.get("query");
      if (q?.trim()) return q.trim();
    } catch {
      // Ignore malformed URL
    }
    if (address?.trim()) return address.trim();
  }
  const cleanAddr = address?.trim();
  if (
    cleanAddr &&
    cleanAddr !== "Route L'Azizi, Makhloufe, Bouzred, Hocine, N 22 El kahnar, ANNABA"
  ) {
    return cleanAddr;
  }
  return STORE_LOCATION.googleMapsEmbedQuery;
}

export function StoreLocationSection() {
  const t = useTranslations("StoreLocation");
  const tFooter = useTranslations("Footer");
  const locale = useLocale();
  const { settings } = useCatalog();

  const mapsUrl = settings?.googleMapsUrl?.trim() || STORE_LOCATION.googleMapsUrl;
  const displayAddress = settings?.address?.trim() || tFooter("address");
  const embedQuery = resolveMapEmbedQuery(settings?.googleMapsUrl, settings?.address);

  const embedSrc = `https://maps.google.com/maps?q=${encodeURIComponent(
    embedQuery
  )}&hl=${encodeURIComponent(locale)}&z=16&output=embed`;

  return (
    <section
      id="localisation"
      className="border-t border-slate-200/70 bg-white py-12"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
          {/* Carte d'informations & bouton Google Maps */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-6 shadow-2xs lg:col-span-5">
            <div className="space-y-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-600">
                  {t("eyebrow")}
                </span>
                <h2 className="mt-1 text-xl font-extrabold tracking-tight text-[#0B1528] sm:text-2xl">
                  {t("title")}
                </h2>
                <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-500">
                  {t("subtitle")}
                </p>
              </div>

              <div className="space-y-3 rounded-xl border border-slate-200/80 bg-white p-4 text-xs sm:text-sm">
                <div className="flex items-start gap-2.5 text-[#0B1528]">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span className="font-semibold leading-relaxed">
                    {displayAddress}
                  </span>
                </div>
                <div className="flex items-center gap-2.5 text-slate-600">
                  <Phone className="h-4 w-4 shrink-0 text-emerald-600" />
                  <a
                    href={`tel:+213${BARIDIMOB_OFFICIAL_ACCOUNT.whatsappDisplay.replace(/\s+/g, "").slice(1)}`}
                    dir="ltr"
                    className="font-semibold hover:text-[#0B1528] transition-colors"
                  >
                    {BARIDIMOB_OFFICIAL_ACCOUNT.whatsappDisplay}
                  </a>
                </div>
              </div>
            </div>

            <div className="mt-6">
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-emerald-700 sm:w-auto"
              >
                <Navigation className="h-4 w-4 shrink-0" />
                <span>{t("ctaLabel")}</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-90" />
              </a>
            </div>
          </div>

          {/* Carte Google Maps intégrée & entièrement cliquable */}
          <div className="relative min-h-[280px] overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-100 shadow-sm sm:min-h-[340px] lg:col-span-7">
            <iframe
              title={t("mapTitle")}
              src={embedSrc}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-full min-h-[280px] w-full border-0 sm:min-h-[340px]"
            />
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t("ctaLabel")}
              className="group absolute inset-0 z-10 flex items-end justify-end bg-transparent p-3 transition-colors hover:bg-[#0B1528]/5"
            >
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B1528]/90 px-3.5 py-2 text-xs font-bold text-white shadow-lg backdrop-blur-xs transition-transform duration-200 group-hover:scale-105 group-hover:bg-emerald-600">
                <MapPin className="h-3.5 w-3.5 text-emerald-400 group-hover:text-white" />
                <span>{t("ctaLabel")}</span>
                <ExternalLink className="h-3 w-3 opacity-85" />
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

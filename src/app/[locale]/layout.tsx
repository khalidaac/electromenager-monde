import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { StoreProvider } from "@/context/StoreContext";
import { CatalogProvider } from "@/context/CatalogContext";
import { CustomerAuthProvider } from "@/context/CustomerAuthContext";
import { FloatingWhatsApp } from "@/components/ui/FloatingWhatsApp";
import { routing, type AppLocale } from "@/i18n/routing";
import { buildCanonicalAndHreflang, buildOpenGraphLocale } from "@/lib/i18n/seo";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const safeLocale: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;
  const t = await getTranslations({ locale: safeLocale, namespace: "Metadata" });

  return {
    title: t("homeTitle"),
    description: t("homeDesc"),
    alternates: buildCanonicalAndHreflang(safeLocale, "/"),
    openGraph: {
      title: t("homeTitle"),
      description: t("homeDesc"),
      locale: buildOpenGraphLocale(safeLocale),
      alternateLocale: ["fr_DZ", "en_US", "ar_DZ"],
      type: "website",
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <NextIntlClientProvider
      locale={locale}
      messages={messages}
      timeZone="Africa/Algiers"
    >
      <CustomerAuthProvider>
        <CatalogProvider>
          <StoreProvider>
            {children}
            <FloatingWhatsApp />
          </StoreProvider>
        </CatalogProvider>
      </CustomerAuthProvider>
    </NextIntlClientProvider>
  );
}

import React from "react";
import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AccountPageShell } from "@/components/account/AccountPageShell";
import { CustomerAuthForm } from "@/components/account/CustomerAuthForms";
import { routing, type AppLocale } from "@/i18n/routing";
import { buildCanonicalAndHreflang, buildOpenGraphLocale } from "@/lib/i18n/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const safeLocale: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;
  const t = await getTranslations({ locale: safeLocale, namespace: "Account" });
  return {
    title: `${t("registerTitle")} | Électroménager Monde`,
    description: t("registerSubtitle"),
    alternates: buildCanonicalAndHreflang(safeLocale, "/mon-compte/inscription"),
    openGraph: {
      title: `${t("registerTitle")} | Électroménager Monde`,
      description: t("registerSubtitle"),
      locale: buildOpenGraphLocale(safeLocale),
      type: "website",
    },
  };
}

export default async function InscriptionPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const safeLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;
  setRequestLocale(safeLocale);
  const tCommon = await getTranslations({ locale: safeLocale, namespace: "Common" });

  return (
    <AccountPageShell loadingLabel={tCommon("loading")}>
      <CustomerAuthForm mode="register" />
    </AccountPageShell>
  );
}

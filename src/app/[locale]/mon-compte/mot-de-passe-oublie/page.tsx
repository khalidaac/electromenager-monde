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
    title: `${t("forgotTitle")} | Électroménager Monde`,
    description: t("forgotSubtitle"),
    alternates: buildCanonicalAndHreflang(safeLocale, "/mon-compte/mot-de-passe-oublie"),
    openGraph: {
      title: `${t("forgotTitle")} | Électroménager Monde`,
      description: t("forgotSubtitle"),
      locale: buildOpenGraphLocale(safeLocale),
      type: "website",
    },
  };
}

export default async function MotDePasseOubliePage({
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
      <CustomerAuthForm mode="forgot" />
    </AccountPageShell>
  );
}

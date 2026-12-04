import type { Metadata, Viewport } from "next";
import { cookies, headers } from "next/headers";
import "./globals.css";
import {
  ADMIN_LOCALE_COOKIE,
  defaultLocale,
  getLocaleDir,
  isAppLocale,
  type AppLocale,
} from "@/i18n/routing";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "Électroménager Monde | L'Électroménager de référence en Algérie",
  description:
    "Découvrez les meilleures marques d'électroménager en Algérie : TV OLED, Réfrigérateurs, Climatiseurs, Machines à laver. Livraison 58 Wilayas, garantie 24 mois pour les marques locales et garantie de marche 24 heures pour les marques importées.",
  icons: {
    icon: "https://ik.imagekit.io/vcnui50e1l/images/logo-em.png",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const headerStore = await headers();
  const cookieStore = await cookies();

  const headerLocale = headerStore.get("x-next-intl-locale");
  const adminLocale = cookieStore.get(ADMIN_LOCALE_COOKIE)?.value;
  const cookieLocale = cookieStore.get("NEXT_LOCALE")?.value;
  const pathnameHeader =
    headerStore.get("x-pathname") || headerStore.get("next-url") || "";
  const isAdminPath = pathnameHeader.startsWith("/admin");

  let locale: AppLocale = defaultLocale;
  if (isAppLocale(headerLocale)) {
    locale = headerLocale;
  } else if (isAdminPath && isAppLocale(adminLocale)) {
    locale = adminLocale;
  } else if (isAppLocale(cookieLocale)) {
    locale = cookieLocale;
  } else if (isAppLocale(adminLocale)) {
    locale = adminLocale;
  }

  return (
    <html lang={locale} dir={getLocaleDir(locale)} suppressHydrationWarning>
      <body className="min-h-screen overflow-x-clip bg-white text-slate-900 antialiased selection:bg-emerald-100 selection:text-emerald-900">
        {children}
      </body>
    </html>
  );
}

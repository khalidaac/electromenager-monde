import type { Metadata } from "next";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";

export const metadata: Metadata = {
  title: "Électroménager Monde | L'Électroménager de référence en Algérie",
  description:
    "Découvrez les meilleures marques d'électroménager en Algérie : TV OLED, Réfrigérateurs, Climatiseurs, Machines à laver. Livraison 58 Wilayas, garantie jusqu'à 24 mois selon la marque et paiement en plusieurs versements.",
  icons: {
    icon: "/images/logo-em.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className="min-h-screen bg-white text-slate-900 antialiased selection:bg-emerald-100 selection:text-emerald-900">
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}

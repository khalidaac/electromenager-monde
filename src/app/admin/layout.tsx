import React from "react";
import type { Metadata } from "next";
import { AdminProvider } from "@/lib/admin/AdminContext";
import { AdminI18nProvider } from "@/lib/admin/AdminI18nContext";
import { AdminGuard } from "@/components/admin/AdminGuard";

export const metadata: Metadata = {
  title: "Back-Office Admin | Électroménager Monde",
  description:
    "Interface d'administration e-commerce Électroménager Monde : commandes, catalogue, clients, stocks et paiements.",
};

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AdminI18nProvider>
      <AdminProvider>
        <AdminGuard>{children}</AdminGuard>
      </AdminProvider>
    </AdminI18nProvider>
  );
}

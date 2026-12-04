import React, { Suspense } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

export function AccountPageShell({
  children,
  loadingLabel = "Chargement...",
}: {
  children: React.ReactNode;
  loadingLabel?: string;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC]">
      <Header />
      <main className="flex-1 py-8 sm:py-10 px-4 sm:px-6 lg:px-8">
        <Suspense
          fallback={
            <div className="mx-auto max-w-4xl px-4 py-16 text-center text-sm text-slate-500">
              {loadingLabel}
            </div>
          }
        >
          {children}
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}

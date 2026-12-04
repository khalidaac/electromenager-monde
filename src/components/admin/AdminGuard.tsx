"use client";

import React, { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useAdmin } from "@/lib/admin/AdminContext";

export function AdminGuard({ children }: { children: React.ReactNode }) {
  const { ready, session } = useAdmin();
  const t = useTranslations("Admin.guard");
  const pathname = usePathname();
  const router = useRouter();

  const isLoginRoute = pathname === "/admin/connexion";

  useEffect(() => {
    if (!ready) return;
    if (!session && !isLoginRoute) {
      router.replace("/admin/connexion");
    } else if (session && isLoginRoute) {
      router.replace("/admin");
    }
  }, [ready, session, isLoginRoute, router]);

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] text-[#0B1528]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
          <p className="text-sm font-semibold text-slate-600">
            {t("loading")}
          </p>
        </div>
      </div>
    );
  }

  if (!session && !isLoginRoute) {
    return null;
  }

  return <>{children}</>;
}

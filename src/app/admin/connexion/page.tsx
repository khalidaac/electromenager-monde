"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  ArrowLeft,
  ArrowRight,
  Lock,
  Mail,
} from "lucide-react";
import { useAdmin } from "@/lib/admin/AdminContext";
import { useAdminI18n } from "@/lib/admin/AdminI18nContext";
import { LOCALE_METADATA, locales, type AppLocale } from "@/i18n/routing";
import { DEMO_ADMIN_CREDENTIALS } from "@/lib/admin/auth";

export default function AdminLoginPage() {
  const router = useRouter();
  const { signIn } = useAdmin();
  const { adminLocale, setAdminLocale } = useAdminI18n();
  const t = useTranslations("Admin.login");

  const [email, setEmail] = useState(DEMO_ADMIN_CREDENTIALS.email);
  const [password, setPassword] = useState(DEMO_ADMIN_CREDENTIALS.password);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const res = await signIn(email, password);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    router.replace("/admin");
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-gradient-to-br from-[#0B1528] via-[#0F1F36] to-[#0B3538] px-4 py-10">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-6 flex items-center justify-between gap-3">
          <Link
            href={`/${adminLocale}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
            {t("backToSite")}
          </Link>

          <div className="inline-flex items-center rounded-xl border border-white/15 bg-white/10 p-0.5 backdrop-blur-sm">
            {locales.map((loc: AppLocale) => {
              const active = adminLocale === loc;
              const meta = LOCALE_METADATA[loc];
              return (
                <button
                  key={loc}
                  type="button"
                  onClick={() => setAdminLocale(loc)}
                  aria-pressed={active}
                  title={meta.nativeName}
                  className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                    active
                      ? "bg-white text-[#0B1528]"
                      : "text-slate-200 hover:text-white"
                  }`}
                >
                  <span>{meta.flag}</span>
                  <span className="uppercase">{loc}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-3xl border border-white/15 bg-white p-6 shadow-2xl sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 p-1.5">
              <img
                src="https://ik.imagekit.io/vcnui50e1l/images/logo-em.png"
                alt="Logo Électroménager Monde"
                className="h-full w-auto object-contain"
              />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-[#0B1528]" dir="ltr">
                Électroménager<span className="text-emerald-600">Monde</span>
              </h1>
              <p className="text-xs font-medium text-slate-500">
                {t("subtitle")}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                {error}
              </div>
            )}

            <div>
              <label
                htmlFor="admin-email"
                className="mb-1.5 block text-xs font-bold text-[#0B1528]"
              >
                {t("email")}
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="admin-email"
                  type="email"
                  dir="ltr"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 ps-10 pe-3.5 text-sm text-[#0B1528] focus:border-emerald-600 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-xs font-bold text-[#0B1528]"
              >
                {t("password")}
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="admin-password"
                  type="password"
                  dir="ltr"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 ps-10 pe-3.5 text-sm text-[#0B1528] focus:border-emerald-600 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B1528] px-4 py-3 text-sm font-bold text-white shadow-md transition-colors hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
            >
              <span>{submitting ? t("signingIn") : t("submit")}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

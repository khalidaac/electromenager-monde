"use client";

import React, { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  User,
} from "lucide-react";
import { Link, useRouter } from "@/i18n/navigation";
import { useCustomerAuth } from "@/context/CustomerAuthContext";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser";
import { isValidCustomerPhoneInput } from "@/lib/validation/phone";

interface AuthFormProps {
  mode: "login" | "register" | "forgot";
}

export function CustomerAuthForm({ mode }: AuthFormProps) {
  const t = useTranslations("Account");
  const locale = useLocale();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams?.get("redirect") || "/mon-compte";

  const { user, signIn, signUp, requestPasswordReset, updatePassword } = useCustomerAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [isRecoveryMode, setIsRecoveryMode] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [verificationEmail, setVerificationEmail] = useState<string | null>(null);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase || mode !== "forgot") return;

    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setIsRecoveryMode(true);
      }
    });

    if (typeof window !== "undefined" && window.location.hash.includes("type=recovery")) {
      setIsRecoveryMode(true);
    }

    return () => {
      sub.subscription.unsubscribe();
    };
  }, [mode]);

  useEffect(() => {
    if (user && (mode === "login" || mode === "register")) {
      const safePath =
        redirectTarget.startsWith("/") && !redirectTarget.startsWith("//")
          ? redirectTarget
          : "/mon-compte";
      router.replace(safePath as "/mon-compte");
    }
  }, [user, mode, redirectTarget, router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setSubmitting(true);
    try {
      const res = await signIn(email, password);
      if (!res.ok) {
        setError(res.error || "Identifiants incorrects.");
        return;
      }
      setSuccessMsg(t("loginSuccess"));
      const safePath =
        redirectTarget.startsWith("/") && !redirectTarget.startsWith("//")
          ? redirectTarget
          : "/mon-compte";
      router.replace(safePath as "/mon-compte");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (fullName.trim().length < 2) {
      setError(t("fullNameLabel"));
      return;
    }
    if (!isValidCustomerPhoneInput(phone)) {
      setError("Numéro de téléphone invalide.");
      return;
    }
    if (password.length < 6) {
      setError(t("passwordLengthError"));
      return;
    }
    if (password !== confirmPassword) {
      setError(t("passwordMismatchError"));
      return;
    }

    setSubmitting(true);
    try {
      const accountPath = locale === "fr" ? "/mon-compte" : "/account";
      const emailRedirectTo =
        typeof window !== "undefined"
          ? `${window.location.origin}/${locale}${accountPath}`
          : undefined;
      const res = await signUp({
        fullName,
        email,
        phone,
        password,
        emailRedirectTo,
      });
      if (!res.ok) {
        setError(res.error || "Impossible de créer le compte.");
        return;
      }
      if (res.needsEmailVerification) {
        setVerificationEmail(email.trim());
        return;
      }
      const safePath =
        redirectTarget.startsWith("/") && !redirectTarget.startsWith("//")
          ? redirectTarget
          : "/mon-compte";
      router.replace(safePath as "/mon-compte");
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setSubmitting(true);
    try {
      if (isRecoveryMode) {
        if (newPassword.length < 6) {
          setError(t("passwordLengthError"));
          return;
        }
        const res = await updatePassword(newPassword);
        if (!res.ok) {
          setError(res.error || "Erreur lors de la mise à jour.");
          return;
        }
        setSuccessMsg(t("passwordUpdated"));
        setTimeout(() => router.replace("/mon-compte"), 1200);
        return;
      }

      const forgotPath =
        locale === "fr" ? "/mon-compte/mot-de-passe-oublie" : "/account/forgot-password";
      const redirectTo =
        typeof window !== "undefined"
          ? `${window.location.origin}/${locale}${forgotPath}`
          : undefined;
      const res = await requestPasswordReset(email, redirectTo);
      if (!res.ok) {
        setError(res.error || "Impossible d'envoyer l'e-mail.");
        return;
      }
      setSuccessMsg(t("resetEmailSent"));
    } finally {
      setSubmitting(false);
    }
  };

  if (verificationEmail) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-emerald-200 bg-white p-6 text-center shadow-sm space-y-4 sm:p-8">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
          <Mail className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-extrabold text-[#0B1528]">
          {t("emailVerificationTitle")}
        </h1>
        <p className="text-xs leading-relaxed text-slate-600">
          {t("emailVerificationBody", { email: verificationEmail })}
        </p>
        <div className="flex flex-col gap-2 pt-2">
          <Link
            href="/mon-compte/connexion"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
          >
            {t("loginBtn")}
          </Link>
          <Link
            href="/categories"
            className="text-xs font-semibold text-slate-500 hover:text-[#0B1528]"
          >
            {t("continueGuest")}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-6 space-y-1.5 text-center">
        {mode !== "login" && (
          <span className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            {mode === "forgot" ? (
              <KeyRound className="h-5 w-5" />
            ) : (
              <ShieldCheck className="h-5 w-5" />
            )}
          </span>
        )}
        <h1 className="text-xl font-extrabold tracking-tight text-[#0B1528] sm:text-2xl">
          {mode === "login"
            ? t("loginTitle")
            : mode === "register"
              ? t("registerTitle")
              : isRecoveryMode
                ? t("resetNewPasswordTitle")
                : t("forgotTitle")}
        </h1>
        {mode !== "login" && (
          <p className="text-xs leading-relaxed text-slate-500">
            {mode === "register" ? t("registerSubtitle") : t("forgotSubtitle")}
          </p>
        )}
      </div>

      {error && (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {mode === "login" && (
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold text-[#0B1528]">
              {t("emailLabel")}
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute start-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="email"
                dir="ltr"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="client@exemple.com"
                className="w-full rounded-xl border border-slate-200 ps-9 pe-3 py-2.5 text-sm text-[#0B1528] focus:border-emerald-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="block text-xs font-bold text-[#0B1528]">
                {t("passwordLabel")}
              </label>
              <Link
                href="/mon-compte/mot-de-passe-oublie"
                className="text-[11px] font-semibold text-emerald-600 hover:underline"
              >
                {t("forgotPasswordLink")}
              </Link>
            </div>
            <div className="relative">
              <Lock className="pointer-events-none absolute start-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-200 ps-9 pe-3 py-2.5 text-sm text-[#0B1528] focus:border-emerald-600 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
          >
            <span>{t("loginBtn")}</span>
            <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </button>

          <div className="border-t border-slate-100 pt-4 text-center space-y-2 text-xs">
            <p className="text-slate-500">
              {t("noAccountYet")}{" "}
              <Link
                href="/mon-compte/inscription"
                className="font-bold text-emerald-700 hover:underline"
              >
                {t("createAccountLink")}
              </Link>
            </p>
            <Link
              href="/categories"
              className="inline-block font-semibold text-slate-500 hover:text-[#0B1528]"
            >
              {t("continueGuest")}
            </Link>
          </div>
        </form>
      )}

      {mode === "register" && (
        <form onSubmit={handleRegister} className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-bold text-[#0B1528]">
              {t("fullNameLabel")}
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute start-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                required
                minLength={2}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Karim Benali"
                className="w-full rounded-xl border border-slate-200 ps-9 pe-3 py-2.5 text-sm text-[#0B1528] focus:border-emerald-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#0B1528]">
              {t("emailLabel")}
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute start-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="email"
                dir="ltr"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="client@exemple.com"
                className="w-full rounded-xl border border-slate-200 ps-9 pe-3 py-2.5 text-sm text-[#0B1528] focus:border-emerald-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#0B1528]">
              {t("phoneLabel")}
            </label>
            <div className="relative">
              <Phone className="pointer-events-none absolute start-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="tel"
                dir="ltr"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0550 12 34 56"
                className="w-full rounded-xl border border-slate-200 ps-9 pe-3 py-2.5 text-sm text-[#0B1528] focus:border-emerald-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#0B1528]">
              {t("passwordLabel")}
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute start-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-200 ps-9 pe-3 py-2.5 text-sm text-[#0B1528] focus:border-emerald-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#0B1528]">
              {t("confirmPasswordLabel")}
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute start-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-200 ps-9 pe-3 py-2.5 text-sm text-[#0B1528] focus:border-emerald-600 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
          >
            <span>{t("registerBtn")}</span>
            <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </button>

          <div className="border-t border-slate-100 pt-4 text-center space-y-2 text-xs">
            <p className="text-slate-500">
              {t("alreadyHaveAccount")}{" "}
              <Link
                href="/mon-compte/connexion"
                className="font-bold text-emerald-700 hover:underline"
              >
                {t("loginBtn")}
              </Link>
            </p>
            <Link
              href="/categories"
              className="inline-block font-semibold text-slate-500 hover:text-[#0B1528]"
            >
              {t("continueGuest")}
            </Link>
          </div>
        </form>
      )}

      {mode === "forgot" && (
        <form onSubmit={handleForgotSubmit} className="space-y-4">
          {isRecoveryMode ? (
            <div>
              <label className="mb-1 block text-xs font-bold text-[#0B1528]">
                {t("newPasswordLabel")}
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute start-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 ps-9 pe-3 py-2.5 text-sm text-[#0B1528] focus:border-emerald-600 focus:outline-none"
                />
              </div>
            </div>
          ) : (
            <div>
              <label className="mb-1 block text-xs font-bold text-[#0B1528]">
                {t("emailLabel")}
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute start-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  dir="ltr"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="client@exemple.com"
                  className="w-full rounded-xl border border-slate-200 ps-9 pe-3 py-2.5 text-sm text-[#0B1528] focus:border-emerald-600 focus:outline-none"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
          >
            <span>{isRecoveryMode ? t("updatePasswordBtn") : t("sendResetBtn")}</span>
          </button>

          <div className="border-t border-slate-100 pt-4 text-center text-xs">
            <Link
              href="/mon-compte/connexion"
              className="font-bold text-emerald-700 hover:underline"
            >
              {t("backToLogin")}
            </Link>
          </div>
        </form>
      )}
    </div>
  );
}

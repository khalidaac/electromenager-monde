"use client";

import React from "react";
import { Clock, ShieldCheck } from "lucide-react";
import { resolveProductWarranty, type WarrantyInput, type WarrantyLocale } from "@/data/warranty";

interface WarrantyBadgeProps {
  warrantyInput: WarrantyInput | string;
  locale?: WarrantyLocale;
  variant?: "compact" | "badge" | "rule";
  showIcon?: boolean;
  className?: string;
}

/**
 * Badge discret distinguant les deux régimes de garantie :
 * - Marques locales : Garantie 24 mois (bouclier émeraude)
 * - Marques importées : Garantie de marche 24 heures (horloge ambre)
 */
export function WarrantyBadge({
  warrantyInput,
  locale = "fr",
  variant = "badge",
  showIcon = true,
  className = "",
}: WarrantyBadgeProps) {
  const info = resolveProductWarranty(warrantyInput, locale);

  const label =
    variant === "compact"
      ? info.shortLabel
      : variant === "rule"
        ? info.ruleLabel
        : info.badgeLabel;

  const toneClass = info.isLocal
    ? "border-emerald-200/80 bg-emerald-50 text-emerald-800"
    : "border-amber-200/80 bg-amber-50 text-amber-800";

  const Icon = info.isLocal ? ShieldCheck : Clock;

  return (
    <span
      title={info.explanation}
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-bold leading-tight ${toneClass} ${className}`}
    >
      {showIcon && <Icon className="h-3 w-3 shrink-0" />}
      <span>{label}</span>
    </span>
  );
}

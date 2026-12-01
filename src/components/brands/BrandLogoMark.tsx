import React from "react";
import type { OfficialBrand } from "@/types/ecommerce";

interface BrandLogoMarkProps {
  brand: OfficialBrand;
  compact?: boolean;
}

export function BrandLogoMark({ brand, compact = false }: BrandLogoMarkProps) {
  const sizeClass = compact ? "text-xs" : "text-base sm:text-lg";

  switch (brand.styleVariant) {
    case "bosch":
      return (
        <span className={`inline-flex items-center gap-1.5 font-extrabold tracking-wide text-[#0B1528] ${sizeClass}`}>
          <span
            aria-hidden="true"
            className={`inline-block rounded-full border-2 border-rose-600 ${
              compact ? "h-3 w-3" : "h-4 w-4"
            }`}
          />
          <span>{brand.wordmark}</span>
        </span>
      );

    case "lg":
      return (
        <span className={`inline-flex items-center gap-1.5 font-extrabold tracking-tight text-[#0B1528] ${sizeClass}`}>
          <span
            aria-hidden="true"
            className={`inline-flex items-center justify-center rounded-full border-2 border-rose-600 font-bold text-rose-600 ${
              compact ? "h-4 w-4 text-[7px]" : "h-5 w-5 text-[9px]"
            }`}
          >
            LG
          </span>
          <span>{brand.wordmark}</span>
        </span>
      );

    case "hisense":
      return (
        <span className={`font-extrabold tracking-tight text-emerald-600 ${sizeClass}`}>
          {brand.wordmark}
        </span>
      );

    case "moulinex":
      return (
        <span className={`font-extrabold italic tracking-tight text-rose-600 ${sizeClass}`}>
          {brand.wordmark}
        </span>
      );

    case "sharp":
    case "tcl":
    case "toshiba":
      return (
        <span className={`font-extrabold tracking-wide text-rose-600 ${sizeClass}`}>
          {brand.wordmark}
        </span>
      );

    case "candy":
    case "whirlpool":
      return (
        <span className={`font-serif italic font-bold tracking-tight text-[#0B1528] ${sizeClass}`}>
          {brand.wordmark}
        </span>
      );

    case "beko":
      return (
        <span className={`font-extrabold lowercase tracking-tight text-slate-700 ${sizeClass}`}>
          {brand.wordmark}
        </span>
      );

    case "electrolux":
    case "panasonic":
    case "philips":
    case "midea":
      return (
        <span className={`font-bold tracking-wider text-slate-600 ${sizeClass}`}>
          {brand.wordmark}
        </span>
      );

    default:
      return (
        <span className={`font-extrabold tracking-wide text-[#0B1528] ${sizeClass}`}>
          {brand.wordmark}
        </span>
      );
  }
}

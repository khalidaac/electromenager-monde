"use client";

import React, { useState } from "react";
import type { OfficialBrand } from "@/types/ecommerce";

const CONDOR_LOGO_URL =
  "https://ik.imagekit.io/vcnui50e1l/images/brands/condor-logo.png?v=2";
const CONDOR_LOGO_FALLBACK = "/images/brands/condor-logo.png?v=2";
const ARISTON_LOGO_URL =
  "https://ik.imagekit.io/vcnui50e1l/images/brands/ariston-logo.png";
const ARISTON_LOGO_FALLBACK = "/images/brands/ariston-logo.png";
const BRANDT_LOGO_URL =
  "https://ik.imagekit.io/vcnui50e1l/images/brands/brandt-logo.png?v=2";
const BRANDT_LOGO_FALLBACK = "/images/brands/brandt-logo.png?v=2";
const CANDY_LOGO_URL =
  "https://ik.imagekit.io/vcnui50e1l/images/brands/candy-logo.png";
const CANDY_LOGO_FALLBACK = "/images/brands/candy-logo.png";
const ELECTROLUX_LOGO_URL =
  "https://ik.imagekit.io/vcnui50e1l/images/brands/electrolux-logo.png";
const ELECTROLUX_LOGO_FALLBACK = "/images/brands/electrolux-logo.png";
const HAIER_LOGO_URL =
  "https://ik.imagekit.io/vcnui50e1l/images/brands/haier-logo.png";
const HAIER_LOGO_FALLBACK = "/images/brands/haier-logo.png";
const HISENSE_LOGO_URL =
  "https://ik.imagekit.io/vcnui50e1l/images/brands/hisense-logo.png";
const HISENSE_LOGO_FALLBACK = "/images/brands/hisense-logo.png";
const LG_LOGO_URL =
  "https://ik.imagekit.io/vcnui50e1l/images/brands/lg-logo.png";
const LG_LOGO_FALLBACK = "/images/brands/lg-logo.png";
const MIDEA_LOGO_URL =
  "https://ik.imagekit.io/vcnui50e1l/images/brands/midea-logo.png";
const MIDEA_LOGO_FALLBACK = "/images/brands/midea-logo.png";
const MOULINEX_LOGO_URL =
  "https://ik.imagekit.io/vcnui50e1l/images/brands/moulinex-logo.jpg";
const MOULINEX_LOGO_FALLBACK = "/images/brands/moulinex-logo.jpg";
const PANASONIC_LOGO_URL =
  "https://ik.imagekit.io/vcnui50e1l/images/brands/panasonic-logo.png";
const PANASONIC_LOGO_FALLBACK = "/images/brands/panasonic-logo.png";
const PHILIPS_LOGO_URL =
  "https://ik.imagekit.io/vcnui50e1l/images/brands/philips-logo.png";
const PHILIPS_LOGO_FALLBACK = "/images/brands/philips-logo.png";
const ROWENTA_LOGO_URL =
  "https://ik.imagekit.io/vcnui50e1l/images/brands/rowenta-logo.png";
const ROWENTA_LOGO_FALLBACK = "/images/brands/rowenta-logo.png";
const SAMSUNG_LOGO_URL =
  "https://ik.imagekit.io/vcnui50e1l/images/brands/samsung-logo.png";
const SAMSUNG_LOGO_FALLBACK = "/images/brands/samsung-logo.png";
const SHARP_LOGO_URL =
  "https://ik.imagekit.io/vcnui50e1l/images/brands/sharp-logo.png";
const SHARP_LOGO_FALLBACK = "/images/brands/sharp-logo.png";
const TCL_LOGO_URL =
  "https://ik.imagekit.io/vcnui50e1l/images/brands/tcl-logo.png";
const TCL_LOGO_FALLBACK = "/images/brands/tcl-logo.png";
const TOSHIBA_LOGO_URL =
  "https://ik.imagekit.io/vcnui50e1l/images/brands/toshiba-logo.png";
const TOSHIBA_LOGO_FALLBACK = "/images/brands/toshiba-logo.png";
const WHIRLPOOL_LOGO_URL =
  "https://ik.imagekit.io/vcnui50e1l/images/brands/whirlpool-logo.png";
const WHIRLPOOL_LOGO_FALLBACK = "/images/brands/whirlpool-logo.png";

interface BrandLogoMarkProps {
  brand: OfficialBrand & { logoUrl?: string };
  compact?: boolean;
}

export function BrandLogoMark({ brand, compact = false }: BrandLogoMarkProps) {
  const [condorSrc, setCondorSrc] = useState(CONDOR_LOGO_URL);
  const [aristonSrc, setAristonSrc] = useState(ARISTON_LOGO_URL);
  const [brandtSrc, setBrandtSrc] = useState(BRANDT_LOGO_URL);
  const [candySrc, setCandySrc] = useState(CANDY_LOGO_URL);
  const [electroluxSrc, setElectroluxSrc] = useState(ELECTROLUX_LOGO_URL);
  const [haierSrc, setHaierSrc] = useState(HAIER_LOGO_URL);
  const [hisenseSrc, setHisenseSrc] = useState(HISENSE_LOGO_URL);
  const [lgSrc, setLgSrc] = useState(LG_LOGO_URL);
  const [mideaSrc, setMideaSrc] = useState(MIDEA_LOGO_URL);
  const [moulinexSrc, setMoulinexSrc] = useState(MOULINEX_LOGO_URL);
  const [panasonicSrc, setPanasonicSrc] = useState(PANASONIC_LOGO_URL);
  const [philipsSrc, setPhilipsSrc] = useState(PHILIPS_LOGO_URL);
  const [rowentaSrc, setRowentaSrc] = useState(ROWENTA_LOGO_URL);
  const [samsungSrc, setSamsungSrc] = useState(SAMSUNG_LOGO_URL);
  const [sharpSrc, setSharpSrc] = useState(SHARP_LOGO_URL);
  const [tclSrc, setTclSrc] = useState(TCL_LOGO_URL);
  const [toshibaSrc, setToshibaSrc] = useState(TOSHIBA_LOGO_URL);
  const [whirlpoolSrc, setWhirlpoolSrc] = useState(WHIRLPOOL_LOGO_URL);
  if (brand.logoUrl) {
    return (
      <img
        src={brand.logoUrl}
        alt={brand.displayName}
        className={
          compact
            ? "max-h-9 max-w-full object-contain"
            : "max-h-12 max-w-[140px] object-contain"
        }
      />
    );
  }

  const wrapClass = compact
    ? "inline-flex items-center justify-center max-h-9 max-w-full"
    : "inline-flex items-center justify-center max-h-12 max-w-[148px]";

  const hClass = compact ? "h-7 w-auto max-w-[58px]" : "h-10 w-auto max-w-[142px]";

  switch (brand.slug) {
    case "samsung":
      return (
        <span dir="ltr" className={wrapClass}>
          <img
            src={samsungSrc}
            alt={brand.displayName}
            onError={() => {
              if (samsungSrc !== SAMSUNG_LOGO_FALLBACK) {
                setSamsungSrc(SAMSUNG_LOGO_FALLBACK);
              }
            }}
            className={`${
              compact ? "max-h-7 max-w-[58px]" : "max-h-9 max-w-[140px]"
            } w-auto object-contain`}
          />
        </span>
      );

    case "lg":
      return (
        <span dir="ltr" className={wrapClass}>
          <img
            src={lgSrc}
            alt={brand.displayName}
            onError={() => {
              if (lgSrc !== LG_LOGO_FALLBACK) {
                setLgSrc(LG_LOGO_FALLBACK);
              }
            }}
            className={`${
              compact ? "max-h-7 max-w-[58px]" : "max-h-10 max-w-[144px]"
            } w-auto object-contain`}
          />
        </span>
      );

    case "bosch":
      return (
        <span dir="ltr" className={wrapClass} aria-label={brand.displayName}>
          <svg viewBox="0 0 176 48" className={hClass} role="img" aria-hidden="true">
            <circle
              cx="26"
              cy="24"
              r="17"
              fill="#FFFFFF"
              stroke="#94A3B8"
              strokeWidth="2.6"
            />
            <circle cx="26" cy="24" r="11" fill="none" stroke="#E20015" strokeWidth="2.2" />
            <rect x="20" y="15" width="3.5" height="18" rx="1" fill="#E20015" />
            <rect x="28.5" y="15" width="3.5" height="18" rx="1" fill="#E20015" />
            <rect x="22" y="22.3" width="8" height="3.4" fill="#E20015" />
            <text
              x="54"
              y="32"
              fill="#E20015"
              fontFamily="Arial, Helvetica, sans-serif"
              fontWeight="900"
              fontSize="24"
              letterSpacing="1.2"
            >
              BOSCH
            </text>
          </svg>
        </span>
      );

    case "beko":
      return (
        <span dir="ltr" className={wrapClass} aria-label={brand.displayName}>
          <svg viewBox="0 0 140 50" className={hClass} role="img" aria-hidden="true">
            <rect x="10" y="7" width="120" height="36" rx="8" fill="#0082C3" />
            <text
              x="70"
              y="31"
              textAnchor="middle"
              fill="#FFFFFF"
              fontFamily="Arial, Helvetica, sans-serif"
              fontWeight="900"
              fontSize="24"
              letterSpacing="-0.5"
            >
              beko
            </text>
            <path d="M18 37 L122 33 L122 38 L18 40 Z" fill="#FFFFFF" opacity="0.9" />
          </svg>
        </span>
      );

    case "ariston":
      return (
        <span dir="ltr" className={wrapClass}>
          <img
            src={aristonSrc}
            alt={brand.displayName}
            onError={() => {
              if (aristonSrc !== ARISTON_LOGO_FALLBACK) {
                setAristonSrc(ARISTON_LOGO_FALLBACK);
              }
            }}
            className={`${
              compact ? "max-h-7 max-w-[58px]" : "max-h-10 max-w-[142px]"
            } w-auto object-contain`}
          />
        </span>
      );

    case "brandt":
      return (
        <span dir="ltr" className={wrapClass}>
          <img
            src={brandtSrc}
            alt={brand.displayName}
            onError={() => {
              if (brandtSrc !== BRANDT_LOGO_FALLBACK) {
                setBrandtSrc(BRANDT_LOGO_FALLBACK);
              }
            }}
            className={`${
              compact ? "max-h-7 max-w-[58px]" : "max-h-9 max-w-[138px]"
            } w-auto object-contain`}
          />
        </span>
      );

    case "candy":
      return (
        <span dir="ltr" className={wrapClass}>
          <img
            src={candySrc}
            alt={brand.displayName}
            onError={() => {
              if (candySrc !== CANDY_LOGO_FALLBACK) {
                setCandySrc(CANDY_LOGO_FALLBACK);
              }
            }}
            className={`${
              compact ? "max-h-7 max-w-[58px]" : "max-h-9 max-w-[138px]"
            } w-auto object-contain`}
          />
        </span>
      );

    case "condor":
      return (
        <span dir="ltr" className={wrapClass}>
          <img
            src={condorSrc}
            alt={brand.displayName}
            onError={() => {
              if (condorSrc !== CONDOR_LOGO_FALLBACK) {
                setCondorSrc(CONDOR_LOGO_FALLBACK);
              }
            }}
            className={`${
              compact ? "max-h-7 max-w-[58px]" : "max-h-10 max-w-[140px]"
            } w-auto object-contain`}
          />
        </span>
      );

    case "electrolux":
      return (
        <span dir="ltr" className={wrapClass}>
          <img
            src={electroluxSrc}
            alt={brand.displayName}
            onError={() => {
              if (electroluxSrc !== ELECTROLUX_LOGO_FALLBACK) {
                setElectroluxSrc(ELECTROLUX_LOGO_FALLBACK);
              }
            }}
            className={`${
              compact ? "max-h-7 max-w-[58px]" : "max-h-10 max-w-[142px]"
            } w-auto object-contain`}
          />
        </span>
      );

    case "haier":
      return (
        <span dir="ltr" className={wrapClass}>
          <img
            src={haierSrc}
            alt={brand.displayName}
            onError={() => {
              if (haierSrc !== HAIER_LOGO_FALLBACK) {
                setHaierSrc(HAIER_LOGO_FALLBACK);
              }
            }}
            className={`${
              compact ? "max-h-7 max-w-[58px]" : "max-h-10 max-w-[140px]"
            } w-auto object-contain mix-blend-multiply`}
          />
        </span>
      );

    case "hisense":
      return (
        <span dir="ltr" className={wrapClass}>
          <img
            src={hisenseSrc}
            alt={brand.displayName}
            onError={() => {
              if (hisenseSrc !== HISENSE_LOGO_FALLBACK) {
                setHisenseSrc(HISENSE_LOGO_FALLBACK);
              }
            }}
            className={`${
              compact ? "max-h-7 max-w-[58px]" : "max-h-9 max-w-[140px]"
            } w-auto object-contain`}
          />
        </span>
      );

    case "midea":
      return (
        <span dir="ltr" className={wrapClass}>
          <img
            src={mideaSrc}
            alt={brand.displayName}
            onError={() => {
              if (mideaSrc !== MIDEA_LOGO_FALLBACK) {
                setMideaSrc(MIDEA_LOGO_FALLBACK);
              }
            }}
            className={`${
              compact ? "max-h-7 max-w-[58px]" : "max-h-10 max-w-[140px]"
            } w-auto object-contain`}
          />
        </span>
      );

    case "moulinex":
      return (
        <span dir="ltr" className={wrapClass}>
          <img
            src={moulinexSrc}
            alt={brand.displayName}
            onError={() => {
              if (moulinexSrc !== MOULINEX_LOGO_FALLBACK) {
                setMoulinexSrc(MOULINEX_LOGO_FALLBACK);
              }
            }}
            className={`${
              compact ? "max-h-8 max-w-[60px]" : "max-h-11 max-w-[144px]"
            } w-auto object-contain mix-blend-multiply`}
          />
        </span>
      );

    case "panasonic":
      return (
        <span dir="ltr" className={wrapClass}>
          <img
            src={panasonicSrc}
            alt={brand.displayName}
            onError={() => {
              if (panasonicSrc !== PANASONIC_LOGO_FALLBACK) {
                setPanasonicSrc(PANASONIC_LOGO_FALLBACK);
              }
            }}
            className={`${
              compact ? "max-h-7 max-w-[58px]" : "max-h-9 max-w-[140px]"
            } w-auto object-contain`}
          />
        </span>
      );

    case "philips":
      return (
        <span dir="ltr" className={wrapClass}>
          <img
            src={philipsSrc}
            alt={brand.displayName}
            onError={() => {
              if (philipsSrc !== PHILIPS_LOGO_FALLBACK) {
                setPhilipsSrc(PHILIPS_LOGO_FALLBACK);
              }
            }}
            className={`${
              compact ? "max-h-7 max-w-[58px]" : "max-h-9 max-w-[140px]"
            } w-auto object-contain`}
          />
        </span>
      );

    case "rowenta":
      return (
        <span dir="ltr" className={wrapClass}>
          <img
            src={rowentaSrc}
            alt={brand.displayName}
            onError={() => {
              if (rowentaSrc !== ROWENTA_LOGO_FALLBACK) {
                setRowentaSrc(ROWENTA_LOGO_FALLBACK);
              }
            }}
            className={`${
              compact ? "max-h-7 max-w-[58px]" : "max-h-10 max-w-[144px]"
            } w-auto rounded-md object-contain`}
          />
        </span>
      );

    case "sharp":
      return (
        <span dir="ltr" className={wrapClass}>
          <img
            src={sharpSrc}
            alt={brand.displayName}
            onError={() => {
              if (sharpSrc !== SHARP_LOGO_FALLBACK) {
                setSharpSrc(SHARP_LOGO_FALLBACK);
              }
            }}
            className={`${
              compact ? "max-h-7 max-w-[58px]" : "max-h-9 max-w-[140px]"
            } w-auto object-contain`}
          />
        </span>
      );

    case "tcl":
      return (
        <span dir="ltr" className={wrapClass}>
          <img
            src={tclSrc}
            alt={brand.displayName}
            onError={() => {
              if (tclSrc !== TCL_LOGO_FALLBACK) {
                setTclSrc(TCL_LOGO_FALLBACK);
              }
            }}
            className={`${
              compact ? "max-h-7 max-w-[58px]" : "max-h-10 max-w-[120px]"
            } w-auto object-contain`}
          />
        </span>
      );

    case "toshiba":
      return (
        <span dir="ltr" className={wrapClass}>
          <img
            src={toshibaSrc}
            alt={brand.displayName}
            onError={() => {
              if (toshibaSrc !== TOSHIBA_LOGO_FALLBACK) {
                setToshibaSrc(TOSHIBA_LOGO_FALLBACK);
              }
            }}
            className={`${
              compact ? "max-h-7 max-w-[58px]" : "max-h-9 max-w-[140px]"
            } w-auto object-contain`}
          />
        </span>
      );

    case "whirlpool":
      return (
        <span dir="ltr" className={wrapClass}>
          <img
            src={whirlpoolSrc}
            alt={brand.displayName}
            onError={() => {
              if (whirlpoolSrc !== WHIRLPOOL_LOGO_FALLBACK) {
                setWhirlpoolSrc(WHIRLPOOL_LOGO_FALLBACK);
              }
            }}
            className={`${
              compact ? "max-h-8 max-w-[60px]" : "max-h-11 max-w-[144px]"
            } w-auto object-contain mix-blend-multiply`}
          />
        </span>
      );

    default:
      return (
        <span
          dir="ltr"
          className={`inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-extrabold tracking-wide text-[#0B1528] ${
            compact ? "text-xs" : "text-sm sm:text-base"
          }`}
        >
          {brand.wordmark}
        </span>
      );
  }
}

"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

interface LogoProps {
  variant?: "light" | "dark";
  showTagline?: boolean;
  showImage?: boolean;
  size?: "default" | "header";
}

export function Logo({
  variant = "light",
  showTagline = true,
  showImage = true,
  size = "default",
}: LogoProps) {
  const isDarkBg = variant === "dark";
  const isHeader = size === "header";
  const t = useTranslations("Common");

  return (
    <Link
      href="/"
      className={`inline-flex items-center group min-w-0 ${
        isHeader ? "gap-2 sm:gap-2.5 shrink sm:shrink-0" : "gap-2 shrink-0"
      }`}
    >
      {showImage && (
        <div
          className={`flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105 ${
            isDarkBg ? "rounded-xl bg-white px-2 py-1 shadow-xs" : ""
          }`}
        >
          <img
            src="https://ik.imagekit.io/vcnui50e1l/images/logo-em.png"
            alt="Logo Électroménager Monde"
            width={300}
            height={160}
            className={`${
              isHeader
                ? "h-9 sm:h-10 lg:h-[43px]"
                : "h-8 sm:h-9"
            } w-auto object-contain`}
          />
        </div>
      )}
      <div className="flex flex-col leading-tight min-w-0">
        <span
          dir="ltr"
          className={`${
            isHeader
              ? "text-[15px] sm:text-[17px] lg:text-[19px]"
              : "text-sm sm:text-base"
          } font-extrabold tracking-tight truncate`}
        >
          <span className={isDarkBg ? "text-white" : "text-[#0B1528]"}>
            Électroménager
          </span>
          <span className="text-emerald-500">Monde</span>
        </span>
        {showTagline && (
          <span
            className={`truncate font-medium tracking-wide sm:max-w-none ${
              isHeader
                ? "max-w-[140px] text-[9.5px] sm:text-[10.5px] lg:text-[11.5px]"
                : "max-w-[165px] text-[9px] sm:text-[10px]"
            } ${
              isDarkBg ? "text-slate-400" : "text-emerald-600"
            }`}
          >
            {t("slogan")}
          </span>
        )}
      </div>
    </Link>
  );
}

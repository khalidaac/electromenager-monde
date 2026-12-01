import React from "react";
import Link from "next/link";

interface LogoProps {
  variant?: "light" | "dark";
  showTagline?: boolean;
  showImage?: boolean;
}

export function Logo({
  variant = "light",
  showTagline = true,
  showImage = true,
}: LogoProps) {
  const isDarkBg = variant === "dark";

  return (
    <Link href="/" className="inline-flex items-center gap-2 group shrink-0">
      {showImage && (
        <div
          className={`flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105 ${isDarkBg ? "rounded-xl bg-white px-2 py-1 shadow-xs" : ""
            }`}
        >
          <img
            src="/images/logo-em.png"
            alt="Logo Électroménager Monde"
            width={300}
            height={160}
            className="h-8 sm:h-9 w-auto object-contain"
          />
        </div>
      )}
      <div className="flex flex-col leading-tight">
        <span className="text-sm sm:text-base font-extrabold tracking-tight">
          <span className={isDarkBg ? "text-white" : "text-[#0B1528]"}>
            Électroménager
          </span>
          <span className="text-emerald-500">Monde</span>
        </span>
        {showTagline && (
          <span
            className={`text-[10px] font-medium tracking-wide ${
              isDarkBg ? "text-slate-400" : "text-emerald-600"
            }`}
          >
            La qualité au meilleur prix en Algérie
          </span>
        )}
      </div>
    </Link>
  );
}

"use client";

import React from "react";
import { CheckCircle2 } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export function Toast() {
  const { toastMessage } = useStore();

  if (!toastMessage) return null;

  return (
    <div className="fixed bottom-22 right-4 sm:bottom-24 sm:right-6 z-50 flex items-center gap-2.5 rounded-xl bg-[#0B1528] px-4 py-3 text-sm font-medium text-white shadow-xl border border-white/10 animate-in fade-in slide-in-from-bottom-3">
      <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-emerald-400" />
      <span>{toastMessage}</span>
    </div>
  );
}

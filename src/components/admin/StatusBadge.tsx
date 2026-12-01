"use client";

import React from "react";
import {
  FORMULA_META,
  ORDER_STATUS_META,
  PAYMENT_STATUS_META,
} from "@/lib/admin/utils";
import type { AdminOrderStatus, AdminPaymentStatus } from "@/lib/admin/types";
import type { PurchaseFormula } from "@/types/ecommerce";

export function OrderStatusBadge({ status }: { status: AdminOrderStatus }) {
  const meta = ORDER_STATUS_META[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap ${meta.badgeClass}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
      {meta.label}
    </span>
  );
}

export function PaymentStatusBadge({ status }: { status: AdminPaymentStatus }) {
  const meta = PAYMENT_STATUS_META[status];
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap ${meta.badgeClass}`}
    >
      {meta.label}
    </span>
  );
}

export function FormulaBadge({ formula }: { formula: PurchaseFormula }) {
  const meta = FORMULA_META[formula];
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap ${meta.badgeClass}`}
    >
      {meta.shortLabel}
    </span>
  );
}

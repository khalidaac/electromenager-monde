import { NextResponse } from "next/server";
import {
  listOrdersForCustomer,
  verifyCustomerFromRequest,
} from "@/lib/supabase/customerAuth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = await verifyCustomerFromRequest(request);
  if (!session) {
    return NextResponse.json({ ok: false, error: "Non authentifié." }, { status: 401 });
  }

  try {
    const orders = await listOrdersForCustomer(session);
    return NextResponse.json({ ok: true, orders });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Erreur serveur." },
      { status: 500 }
    );
  }
}

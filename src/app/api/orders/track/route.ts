import { NextResponse } from "next/server";
import { trackOrderInSupabase } from "@/lib/supabase/adminDb";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const ref = (searchParams.get("ref") ?? searchParams.get("q") ?? "").trim();
  const phone = (searchParams.get("phone") ?? "").trim();

  if (!ref || !phone) {
    return NextResponse.json(
      {
        source: "supabase",
        error:
          "La référence de commande et le numéro de téléphone du client sont obligatoires pour consulter le suivi.",
        code: "CREDENTIALS_REQUIRED",
        orders: [],
      },
      { status: 403 }
    );
  }

  const res = await trackOrderInSupabase(ref, phone);

  if (res.status === "forbidden") {
    return NextResponse.json(
      {
        source: "supabase",
        error:
          "Accès refusé : le numéro de téléphone ne correspond pas à cette commande.",
        code: "FORBIDDEN",
        orders: [],
      },
      { status: 403 }
    );
  }

  if (res.status === "not_found") {
    return NextResponse.json(
      {
        source: "supabase",
        error: "Aucune commande trouvée avec cette référence.",
        code: "NOT_FOUND",
        orders: [],
      },
      { status: 404 }
    );
  }

  if (res.status === "unavailable") {
    return NextResponse.json({ source: "unavailable", orders: [] });
  }

  return NextResponse.json({
    source: "supabase",
    order: res.order,
    orders: [res.order],
  });
}

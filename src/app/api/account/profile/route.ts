import { NextResponse } from "next/server";
import {
  isValidCustomerPhoneInput,
  isValidWilayaInput,
  loadCustomerProfileAndAddresses,
  saveCustomerProfile,
  verifyCustomerFromRequest,
} from "@/lib/supabase/customerAuth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = await verifyCustomerFromRequest(request);
  if (!session) {
    return NextResponse.json({ ok: false, error: "Non authentifié." }, { status: 401 });
  }

  try {
    const { profile, addresses } = await loadCustomerProfileAndAddresses(session);
    return NextResponse.json({ ok: true, profile, addresses });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Erreur serveur." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  const session = await verifyCustomerFromRequest(request);
  if (!session) {
    return NextResponse.json({ ok: false, error: "Non authentifié." }, { status: 401 });
  }

  try {
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const fullName = String(body.fullName ?? "").trim();
    const phone = String(body.phone ?? "").trim();
    const wilaya = String(body.wilaya ?? "").trim();
    const commune = String(body.commune ?? "").trim();
    const address = String(body.address ?? "").trim();
    const instructions = String(body.instructions ?? "").trim();

    if (fullName.length < 2) {
      return NextResponse.json(
        { ok: false, error: "Le nom et prénom est requis." },
        { status: 400 }
      );
    }
    if (phone && !isValidCustomerPhoneInput(phone)) {
      return NextResponse.json(
        { ok: false, error: "Numéro de téléphone invalide." },
        { status: 400 }
      );
    }
    if (wilaya && !isValidWilayaInput(wilaya)) {
      return NextResponse.json(
        { ok: false, error: "Wilaya invalide." },
        { status: 400 }
      );
    }

    const profile = await saveCustomerProfile(session, {
      fullName,
      phone,
      wilaya: wilaya || "16 - Alger",
      commune,
      address,
      instructions,
    });

    return NextResponse.json({ ok: true, profile });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Erreur serveur." },
      { status: 500 }
    );
  }
}

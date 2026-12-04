import { NextResponse } from "next/server";
import {
  addCustomerAddress,
  deleteCustomerAddress,
  isValidCustomerPhoneInput,
  isValidWilayaInput,
  loadCustomerProfileAndAddresses,
  updateCustomerAddress,
  verifyCustomerFromRequest,
} from "@/lib/supabase/customerAuth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = await verifyCustomerFromRequest(request);
  if (!session) {
    return NextResponse.json({ ok: false, error: "Non authentifié." }, { status: 401 });
  }

  try {
    const { addresses } = await loadCustomerProfileAndAddresses(session);
    return NextResponse.json({ ok: true, addresses });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Erreur serveur." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const session = await verifyCustomerFromRequest(request);
  if (!session) {
    return NextResponse.json({ ok: false, error: "Non authentifié." }, { status: 401 });
  }

  try {
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const label = String(body.label ?? "Adresse").trim() || "Adresse";
    const fullName = String(body.fullName ?? "").trim();
    const phone = String(body.phone ?? "").trim();
    const wilaya = String(body.wilaya ?? "").trim();
    const commune = String(body.commune ?? "").trim();
    const address = String(body.address ?? "").trim();
    const instructions = String(body.instructions ?? "").trim();
    const isDefault = Boolean(body.isDefault);

    if (fullName.length < 2) {
      return NextResponse.json(
        { ok: false, error: "Nom et prénom requis pour cette adresse." },
        { status: 400 }
      );
    }
    if (!isValidCustomerPhoneInput(phone)) {
      return NextResponse.json(
        { ok: false, error: "Numéro de téléphone invalide." },
        { status: 400 }
      );
    }
    if (!isValidWilayaInput(wilaya)) {
      return NextResponse.json(
        { ok: false, error: "Wilaya invalide." },
        { status: 400 }
      );
    }
    if (address.length < 3) {
      return NextResponse.json(
        { ok: false, error: "Adresse de livraison requise." },
        { status: 400 }
      );
    }

    const addresses = await addCustomerAddress(session, {
      label,
      fullName,
      phone,
      wilaya,
      commune,
      address,
      instructions,
      isDefault,
    });

    return NextResponse.json({ ok: true, addresses }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Erreur serveur." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const session = await verifyCustomerFromRequest(request);
  if (!session) {
    return NextResponse.json({ ok: false, error: "Non authentifié." }, { status: 401 });
  }

  try {
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const id = String(body.id ?? "").trim();
    if (!id) {
      return NextResponse.json(
        { ok: false, error: "Identifiant d'adresse requis." },
        { status: 400 }
      );
    }

    const patch: Record<string, unknown> = {};
    if (body.label !== undefined) patch.label = String(body.label).trim() || "Adresse";
    if (body.fullName !== undefined) {
      const val = String(body.fullName).trim();
      if (val.length < 2) {
        return NextResponse.json({ ok: false, error: "Nom complet requis." }, { status: 400 });
      }
      patch.fullName = val;
    }
    if (body.phone !== undefined) {
      const val = String(body.phone).trim();
      if (!isValidCustomerPhoneInput(val)) {
        return NextResponse.json({ ok: false, error: "Numéro invalide." }, { status: 400 });
      }
      patch.phone = val;
    }
    if (body.wilaya !== undefined) {
      const val = String(body.wilaya).trim();
      if (!isValidWilayaInput(val)) {
        return NextResponse.json({ ok: false, error: "Wilaya invalide." }, { status: 400 });
      }
      patch.wilaya = val;
    }
    if (body.commune !== undefined) patch.commune = String(body.commune).trim();
    if (body.address !== undefined) {
      const val = String(body.address).trim();
      if (val.length < 3) {
        return NextResponse.json({ ok: false, error: "Adresse requise." }, { status: 400 });
      }
      patch.address = val;
    }
    if (body.instructions !== undefined) patch.instructions = String(body.instructions).trim();
    if (body.isDefault !== undefined) patch.isDefault = Boolean(body.isDefault);

    const addresses = await updateCustomerAddress(
      session,
      id,
      patch as Parameters<typeof updateCustomerAddress>[2]
    );
    return NextResponse.json({ ok: true, addresses });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Erreur serveur." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const session = await verifyCustomerFromRequest(request);
  if (!session) {
    return NextResponse.json({ ok: false, error: "Non authentifié." }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id")?.trim();
    if (!id) {
      return NextResponse.json(
        { ok: false, error: "Identifiant d'adresse requis." },
        { status: 400 }
      );
    }

    const addresses = await deleteCustomerAddress(session, id);
    return NextResponse.json({ ok: true, addresses });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Erreur serveur." },
      { status: 500 }
    );
  }
}

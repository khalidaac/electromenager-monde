-- ============================================================================
-- Migration 003 : Données système idempotentes (Administrateur & Paramètres par défaut)
-- Ne supprime ni n'écrase jamais les données commerciales existantes.
-- ============================================================================

insert into public.admin_users (auth_user_id, email, full_name, role, active)
values (
  '357ddfee-46f7-462f-ae37-317a91b0ecc2'::uuid,
  'acmalika023@gmail.com',
  'KHALIDA',
  'super_admin',
  true
)
on conflict (email) do update set
  auth_user_id = excluded.auth_user_id,
  role = 'super_admin',
  active = true;

insert into public.store_settings (id, data)
values (
  'default',
  '{
    "storeName": "Électroménager Monde",
    "legalName": "SARL Électroménager Monde Algérie",
    "slogan": "La qualité au meilleur prix en Algérie",
    "email": "electromenagermonde@gmail.com",
    "phone": "0793 72 26 48",
    "whatsappDisplay": "0793 72 26 48",
    "whatsappHref": "https://wa.me/213793722648",
    "address": "Route L''Azizi, Makhloufe, Bouzred, Hocine, N 22 El kahnar, ANNABA",
    "googleMapsUrl": "https://maps.app.goo.gl/QZPpdd8UsUqXetWh6?g_st=it",
    "baridimobRip": "00799999000123456789",
    "baridimobCle": "45",
    "baridimobHolder": "SARL Électroménager Monde Algérie",
    "baridimobInstitution": "Compte d''entreprise certifié Algérie Poste",
    "defaultWarrantyMonths": 24,
    "advanceThresholdDA": 25000,
    "advanceRatePercent": 25,
    "installmentDefaultMonths": 3,
    "lowStockDefaultThreshold": 4,
    "deliveryDelayText": "24h à 48h partout en Algérie (58 Wilayas)",
    "enableCashFormula": true,
    "enableAdvanceFormula": true,
    "enableFaciliteFormula": true,
    "currencyLabel": "DA"
  }'::jsonb
)
on conflict (id) do nothing;

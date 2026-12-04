-- ============================================================================
-- Migration 003 : Données système idempotentes (Administrateur & Paramètres par défaut)
-- Ne supprime ni n'écrase jamais les données commerciales existantes.
-- ============================================================================

insert into public.admin_users (email, full_name, role, active)
values (
  'admin@electromenagermonde.dz',
  'Administrateur Principal',
  'super_admin',
  true
)
on conflict (email) do nothing;

insert into public.store_settings (id, data)
values (
  'default',
  '{
    "storeName": "Électroménager Monde",
    "legalName": "SAS ÉLECTROMÉNAGER MONDE ALGÉRIE",
    "slogan": "La qualité au meilleur prix en Algérie",
    "email": "electromenagermonde@gmail.com",
    "phone": "0793 72 26 48",
    "whatsappDisplay": "0793 72 26 48",
    "whatsappHref": "https://wa.me/213793722648",
    "address": "Route L''Azizi, Makhloufe, Bouzred, Hocine, N 22 El kahnar, ANNABA",
    "baridimobRip": "00799999002458193042",
    "baridimobCle": "42",
    "baridimobHolder": "SAS ÉLECTROMÉNAGER MONDE ALGÉRIE",
    "baridimobInstitution": "Algérie Poste — BaridiMob / CCP",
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

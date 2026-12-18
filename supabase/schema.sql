-- ============================================================================
-- Électroménager Monde — Schéma Complet Consolidé Supabase (PostgreSQL)
-- Consolide proprement les 7 migrations (001 à 007) :
--   • 20 tables relationnelles (mise à niveau non destructive des 7 tables existantes
--     + création des 13 tables manquantes)
--   • Clés étrangères, contraintes CHECK, index, triggers et fonctions RPC
--   • Politiques RLS strictes, privilèges GRANT explicites et REVOKE EXECUTE
--     sur les fonctions SECURITY DEFINER
-- À exécuter dans : Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

-- ============================================================================
-- Migration 001 : Schéma relationnel complet Électroménager Monde
-- Tables : catégories, marques, relations marques-catégories, produits,
--          promotions, relations promos-produits, clients, commandes,
--          lignes de commande, historique des statuts, paiements,
--          mouvements de stock, paramètres, administrateurs.
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. Catégories principales & sous-catégories
create table if not exists public.admin_categories (
  id text primary key,
  slug text unique not null,
  name text not null,
  description text not null default '',
  image text not null default '',
  product_count integer not null default 0 check (product_count >= 0),
  display_order integer not null default 0,
  featured boolean not null default false,
  active boolean not null default true,
  sub_categories jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

-- 2. Marques partenaires
create table if not exists public.admin_brands (
  id text primary key,
  slug text unique not null,
  name text not null,
  display_name text not null,
  wordmark text not null,
  tagline text not null default '',
  description text not null default '',
  style_variant text not null default 'default',
  official_badge boolean not null default false,
  popular boolean not null default false,
  warranty_months integer not null default 12 check (warranty_months >= 0 and warranty_months <= 120),
  category_slugs jsonb not null default '[]'::jsonb,
  logo_url text,
  website text,
  active boolean not null default true,
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

-- 3. Relation N-N Marques <-> Catégories
create table if not exists public.brand_categories (
  brand_id text not null references public.admin_brands(id) on delete cascade,
  category_id text not null references public.admin_categories(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (brand_id, category_id)
);

-- 4. Produits
create table if not exists public.admin_products (
  id text primary key,
  slug text unique not null,
  sku text not null,
  name text not null,
  brand text not null,
  brand_slug text not null,
  brand_id text references public.admin_brands(id) on delete set null,
  category_slug text not null,
  category_id text references public.admin_categories(id) on delete set null,
  category_name text not null,
  sub_category_slug text,
  price_da numeric(12, 2) not null check (price_da >= 0),
  original_price_da numeric(12, 2) check (original_price_da is null or original_price_da >= 0),
  monthly_price_da numeric(12, 2) not null check (monthly_price_da >= 0),
  price_eur numeric(12, 2) check (price_eur is null or price_eur >= 0),
  discount_percent integer check (discount_percent is null or (discount_percent >= 0 and discount_percent <= 100)),
  badge text,
  badge_label text,
  rating numeric(3, 2) not null default 4.80,
  review_count integer not null default 0 check (review_count >= 0),
  image text not null,
  gallery jsonb not null default '[]'::jsonb,
  in_stock boolean not null default true,
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  low_stock_threshold integer not null default 4 check (low_stock_threshold >= 0),
  warranty_months integer not null default 12 check (warranty_months >= 0 and warranty_months <= 120),
  is_promo boolean not null default false,
  featured boolean not null default false,
  active boolean not null default true,
  short_description text not null default '',
  description text not null default '',
  specs jsonb not null default '[]'::jsonb,
  highlights jsonb not null default '[]'::jsonb,
  colors jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  is_demo boolean not null default false
);

-- 5. Promotions
create table if not exists public.admin_promotions (
  id text primary key,
  slug text unique not null,
  title text not null,
  description text not null default '',
  brand text not null,
  product_id text references public.admin_products(id) on delete set null,
  category_key text not null,
  category_name text not null,
  discount_type text not null default 'percent' check (discount_type in ('percent', 'fixed')),
  discount_value numeric(12, 2) not null default 0 check (discount_value >= 0),
  original_price_da numeric(12, 2) not null check (original_price_da >= 0),
  promo_price_da numeric(12, 2) not null check (promo_price_da >= 0),
  discount_percent integer not null check (discount_percent >= 0 and discount_percent <= 100),
  code text,
  stock_label text not null default 'En stock',
  image text not null,
  highlights jsonb not null default '[]'::jsonb,
  starts_at text not null,
  ends_at text not null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  is_demo boolean not null default false
);

-- 6. Relation N-N Promotions <-> Produits
create table if not exists public.promotion_products (
  promotion_id text not null references public.admin_promotions(id) on delete cascade,
  product_id text not null references public.admin_products(id) on delete cascade,
  primary key (promotion_id, product_id)
);

-- 7. Clients
create table if not exists public.admin_customers (
  id text primary key,
  auth_user_id uuid,
  full_name text not null,
  phone text not null,
  email text,
  wilaya text not null,
  commune text not null default '',
  address text not null default '',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  is_demo boolean not null default false
);

-- 8. Commandes (Formules 1, 2 & 3)
create table if not exists public.admin_orders (
  id text primary key,
  reference text unique not null,
  customer_id text references public.admin_customers(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  status text not null default 'en_attente'
    check (status in ('en_attente', 'confirmee', 'en_preparation', 'expediee', 'livree', 'annulee')),
  payment_status text not null default 'en_attente'
    check (payment_status in ('en_attente', 'partiel', 'paye', 'rembourse')),
  formula smallint not null check (formula in (1, 2, 3)),
  customer jsonb not null,
  items jsonb not null default '[]'::jsonb,
  subtotal_da numeric(12, 2) not null default 0 check (subtotal_da >= 0),
  shipping_fee_da numeric(12, 2) not null default 0 check (shipping_fee_da >= 0),
  total_da numeric(12, 2) not null check (total_da >= 0),
  declared_advance_da numeric(12, 2) not null default 0 check (declared_advance_da >= 0),
  paid_da numeric(12, 2) not null default 0 check (paid_da >= 0),
  remaining_da numeric(12, 2) not null default 0 check (remaining_da >= 0),
  currency text not null default 'DZD' check (currency in ('DZD', 'EUR')),
  total_eur numeric(12, 2),
  advance_eur numeric(12, 2),
  rest_eur numeric(12, 2),
  cash_payment_method text,
  advance_payment_method text,
  balance_method text,
  baridimob_ref text,
  receipt_file_name text,
  baridimob_payer jsonb,
  edahabia_payer jsonb,
  international_payer jsonb,
  due_date_label text,
  installment_months integer,
  installment_paid_months integer,
  preferred_installment_channel text,
  notes text,
  is_demo boolean not null default false,
  source text not null default 'storefront' check (source in ('demo', 'storefront', 'admin'))
);

-- 9. Lignes de commande (instantané immuable prix + produit au moment de l'achat)
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id text not null references public.admin_orders(id) on delete restrict,
  product_id text references public.admin_products(id) on delete set null,
  product_slug text not null,
  product_name text not null,
  brand text not null,
  sku text,
  image text not null default '',
  formula smallint not null check (formula in (1, 2, 3)),
  selected_color text,
  quantity integer not null check (quantity > 0),
  unit_price_da numeric(12, 2) not null check (unit_price_da >= 0),
  line_total_da numeric(12, 2) not null check (line_total_da >= 0),
  warranty_months integer not null default 12,
  created_at timestamptz not null default now()
);

-- 10. Historique horodaté des statuts de commande (5 étapes + annulation)
create table if not exists public.order_status_history (
  id uuid primary key default gen_random_uuid(),
  order_id text not null references public.admin_orders(id) on delete restrict,
  previous_status text,
  new_status text not null check (new_status in ('en_attente', 'confirmee', 'en_preparation', 'expediee', 'livree', 'annulee')),
  note text,
  changed_by text not null default 'system',
  changed_at timestamptz not null default now()
);

-- 11. Paiements (aucune donnée sensible de carte ou CVV stockée)
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id text not null references public.admin_orders(id) on delete restrict,
  customer_id text references public.admin_customers(id) on delete set null,
  amount numeric(12, 2) not null check (amount >= 0),
  currency text not null default 'DZD' check (currency in ('DZD', 'EUR')),
  amount_da_equivalent numeric(12, 2) not null default 0 check (amount_da_equivalent >= 0),
  payment_method text not null,
  transaction_ref text,
  status text not null default 'en_attente' check (status in ('en_attente', 'valide', 'refuse', 'rembourse')),
  receipt_url text,
  notes text,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 12. Mouvements de stock (entrées, réservations, restaurations, ajustements)
create table if not exists public.stock_movements (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references public.admin_products(id) on delete cascade,
  quantity_delta integer not null,
  previous_quantity integer not null check (previous_quantity >= 0),
  new_quantity integer not null check (new_quantity >= 0),
  reason text not null check (reason in ('order_created', 'order_cancelled', 'manual_adjustment', 'restock', 'initial')),
  reference_id text,
  note text,
  created_by text not null default 'system',
  created_at timestamptz not null default now()
);

-- 13. Paramètres généraux du site (aucune clé secrète stockée ici)
create table if not exists public.store_settings (
  id text primary key default 'default',
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- 14. Administrateurs autorisés (lié à Supabase Auth auth.users)
create table if not exists public.admin_users (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique,
  email text unique not null,
  full_name text not null,
  role text not null default 'admin' check (role in ('super_admin', 'admin', 'manager')),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================================
-- Mise à niveau non destructive des 7 tables préexistantes (ajout des colonnes manquantes)
-- Conserve intégralement toutes les données déjà présentes.
-- ============================================================================
alter table if exists public.admin_categories
  add column if not exists display_order integer not null default 0,
  add column if not exists sub_categories jsonb not null default '[]'::jsonb,
  add column if not exists translations jsonb not null default '{}'::jsonb,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now(),
  add column if not exists deleted_at timestamptz;

alter table if exists public.admin_brands
  add column if not exists official_badge boolean not null default false,
  add column if not exists popular boolean not null default false,
  add column if not exists warranty_months integer not null default 12,
  add column if not exists category_slugs jsonb not null default '[]'::jsonb,
  add column if not exists logo_url text,
  add column if not exists website text,
  add column if not exists translations jsonb not null default '{}'::jsonb,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now(),
  add column if not exists deleted_at timestamptz;

alter table if exists public.admin_products
  add column if not exists brand_id text references public.admin_brands(id) on delete set null,
  add column if not exists category_id text references public.admin_categories(id) on delete set null,
  add column if not exists sub_category_slug text,
  add column if not exists price_eur numeric(12, 2),
  add column if not exists gallery jsonb not null default '[]'::jsonb,
  add column if not exists low_stock_threshold integer not null default 4,
  add column if not exists is_promo boolean not null default false,
  add column if not exists featured boolean not null default false,
  add column if not exists active boolean not null default true,
  add column if not exists short_description text not null default '',
  add column if not exists specs jsonb not null default '[]'::jsonb,
  add column if not exists highlights jsonb not null default '[]'::jsonb,
  add column if not exists colors jsonb not null default '[]'::jsonb,
  add column if not exists translations jsonb not null default '{}'::jsonb,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now(),
  add column if not exists deleted_at timestamptz,
  add column if not exists is_demo boolean not null default false;

alter table if exists public.admin_promotions
  add column if not exists product_id text references public.admin_products(id) on delete set null,
  add column if not exists discount_type text not null default 'percent',
  add column if not exists discount_value numeric(12, 2) not null default 0,
  add column if not exists code text,
  add column if not exists stock_label text not null default 'En stock',
  add column if not exists highlights jsonb not null default '[]'::jsonb,
  add column if not exists translations jsonb not null default '{}'::jsonb,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now(),
  add column if not exists deleted_at timestamptz,
  add column if not exists is_demo boolean not null default false;

alter table if exists public.admin_customers
  add column if not exists auth_user_id uuid,
  add column if not exists email text,
  add column if not exists commune text not null default '',
  add column if not exists address text not null default '',
  add column if not exists notes text,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now(),
  add column if not exists deleted_at timestamptz,
  add column if not exists is_demo boolean not null default false;

alter table if exists public.admin_orders
  add column if not exists customer_id text references public.admin_customers(id) on delete set null,
  add column if not exists user_id uuid references auth.users(id) on delete set null,
  add column if not exists updated_at timestamptz not null default now(),
  add column if not exists deleted_at timestamptz,
  add column if not exists subtotal_da numeric(12, 2) not null default 0,
  add column if not exists shipping_fee_da numeric(12, 2) not null default 0,
  add column if not exists declared_advance_da numeric(12, 2) not null default 0,
  add column if not exists currency text not null default 'DZD',
  add column if not exists total_eur numeric(12, 2),
  add column if not exists advance_eur numeric(12, 2),
  add column if not exists rest_eur numeric(12, 2),
  add column if not exists cash_payment_method text,
  add column if not exists advance_payment_method text,
  add column if not exists balance_method text,
  add column if not exists baridimob_ref text,
  add column if not exists receipt_file_name text,
  add column if not exists baridimob_payer jsonb,
  add column if not exists edahabia_payer jsonb,
  add column if not exists international_payer jsonb,
  add column if not exists due_date_label text,
  add column if not exists installment_months integer,
  add column if not exists installment_paid_months integer,
  add column if not exists preferred_installment_channel text,
  add column if not exists notes text,
  add column if not exists is_demo boolean not null default false,
  add column if not exists source text not null default 'storefront';

-- Index sur les colonnes fréquemment recherchées
create index if not exists idx_admin_categories_slug on public.admin_categories (slug);
create index if not exists idx_admin_brands_slug on public.admin_brands (slug);
create index if not exists idx_admin_products_brand on public.admin_products (brand_slug);
create index if not exists idx_admin_products_category on public.admin_products (category_slug);
create index if not exists idx_admin_products_active on public.admin_products (active) where deleted_at is null;
create index if not exists idx_admin_customers_phone on public.admin_customers (phone);
create index if not exists idx_admin_orders_reference on public.admin_orders (reference);
create index if not exists idx_admin_orders_customer_id on public.admin_orders (customer_id);
create index if not exists idx_admin_orders_status on public.admin_orders (status);
create index if not exists idx_admin_orders_created_at on public.admin_orders (created_at desc);
create index if not exists idx_order_items_order_id on public.order_items (order_id);
create index if not exists idx_order_items_product_id on public.order_items (product_id);
create index if not exists idx_order_status_history_order_id on public.order_status_history (order_id, changed_at desc);
create index if not exists idx_payments_order_id on public.payments (order_id);
create index if not exists idx_payments_status on public.payments (status);
create index if not exists idx_stock_movements_product_id on public.stock_movements (product_id, created_at desc);

-- ============================================================================
-- Migration 002 : Fonctions SQL, Triggers automatiques & Politiques RLS
-- ============================================================================

-- 1. Trigger générique updated_at
create or replace function public.fn_set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_admin_categories_updated_at on public.admin_categories;
create trigger trg_admin_categories_updated_at
  before update on public.admin_categories
  for each row execute function public.fn_set_updated_at();

drop trigger if exists trg_admin_brands_updated_at on public.admin_brands;
create trigger trg_admin_brands_updated_at
  before update on public.admin_brands
  for each row execute function public.fn_set_updated_at();

drop trigger if exists trg_admin_products_updated_at on public.admin_products;
create trigger trg_admin_products_updated_at
  before update on public.admin_products
  for each row execute function public.fn_set_updated_at();

drop trigger if exists trg_admin_promotions_updated_at on public.admin_promotions;
create trigger trg_admin_promotions_updated_at
  before update on public.admin_promotions
  for each row execute function public.fn_set_updated_at();

drop trigger if exists trg_admin_customers_updated_at on public.admin_customers;
create trigger trg_admin_customers_updated_at
  before update on public.admin_customers
  for each row execute function public.fn_set_updated_at();

drop trigger if exists trg_admin_orders_updated_at on public.admin_orders;
create trigger trg_admin_orders_updated_at
  before update on public.admin_orders
  for each row execute function public.fn_set_updated_at();

drop trigger if exists trg_payments_updated_at on public.payments;
create trigger trg_payments_updated_at
  before update on public.payments
  for each row execute function public.fn_set_updated_at();

drop trigger if exists trg_admin_users_updated_at on public.admin_users;
create trigger trg_admin_users_updated_at
  before update on public.admin_users
  for each row execute function public.fn_set_updated_at();

-- 2. Génération automatique d'une référence unique EM-YYMMDD-XXXX si vide
create or replace function public.fn_generate_order_reference()
returns trigger
language plpgsql
as $$
declare
  candidate text;
begin
  if new.reference is null or btrim(new.reference) = '' then
    loop
      candidate := 'EM-' || to_char(now(), 'YYMMDD') || '-' ||
        upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 4));
      exit when not exists (select 1 from public.admin_orders where reference = candidate);
    end loop;
    new.reference := candidate;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_admin_orders_generate_ref on public.admin_orders;
create trigger trg_admin_orders_generate_ref
  before insert on public.admin_orders
  for each row execute function public.fn_generate_order_reference();

-- 3. Historique automatique des changements de statut de commande
create or replace function public.fn_log_order_status_change()
returns trigger
language plpgsql
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.order_status_history (order_id, previous_status, new_status, note, changed_by)
    values (new.id, null, new.status, 'Création de la commande', coalesce(new.source, 'system'));
  elsif tg_op = 'UPDATE' and new.status is distinct from old.status then
    insert into public.order_status_history (order_id, previous_status, new_status, note, changed_by)
    values (new.id, old.status, new.status, new.notes, 'admin');
  end if;
  return new;
end;
$$;

drop trigger if exists trg_admin_orders_status_history on public.admin_orders;
create trigger trg_admin_orders_status_history
  after insert or update of status on public.admin_orders
  for each row execute function public.fn_log_order_status_change();

-- 4. Synchronisation in_stock avant sauvegarde produit (interdiction stock négatif)
create or replace function public.fn_sync_product_in_stock()
returns trigger
language plpgsql
as $$
begin
  if new.stock_quantity < 0 then
    raise exception 'Stock négatif interdit pour le produit %', new.id;
  end if;
  new.in_stock := new.stock_quantity > 0;
  return new;
end;
$$;

drop trigger if exists trg_admin_products_sync_stock on public.admin_products;
create trigger trg_admin_products_sync_stock
  before insert or update of stock_quantity on public.admin_products
  for each row execute function public.fn_sync_product_in_stock();

-- 5. Recalcul automatique paid_da / remaining_da / payment_status lors d'un paiement validé
create or replace function public.fn_recalculate_order_payments()
returns trigger
language plpgsql
as $$
declare
  target_order_id text;
  total_verified numeric(12, 2);
  total_refunded numeric(12, 2);
  order_total numeric(12, 2);
  next_remaining numeric(12, 2);
  next_payment_status text;
begin
  target_order_id := coalesce(new.order_id, old.order_id);

  select total_da into order_total
  from public.admin_orders
  where id = target_order_id;

  if order_total is null then
    return coalesce(new, old);
  end if;

  select coalesce(sum(amount_da_equivalent), 0)
  into total_verified
  from public.payments
  where order_id = target_order_id and status = 'valide';

  select coalesce(sum(amount_da_equivalent), 0)
  into total_refunded
  from public.payments
  where order_id = target_order_id and status = 'rembourse';

  next_remaining := greatest(0, order_total - total_verified);

  if total_refunded > 0 and total_verified = 0 then
    next_payment_status := 'rembourse';
  elsif order_total > 0 and total_verified >= order_total then
    next_payment_status := 'paye';
  elsif total_verified > 0 then
    next_payment_status := 'partiel';
  else
    next_payment_status := 'en_attente';
  end if;

  update public.admin_orders
  set
    paid_da = total_verified,
    remaining_da = next_remaining,
    payment_status = next_payment_status,
    updated_at = now()
  where id = target_order_id;

  return coalesce(new, old);
end;
$$;

drop trigger if exists trg_payments_recalculate_order on public.payments;
create trigger trg_payments_recalculate_order
  after insert or update or delete on public.payments
  for each row execute function public.fn_recalculate_order_payments();

-- 6. Fonction atomique de mouvement de stock (empêche stock négatif)
create or replace function public.rpc_adjust_product_stock(
  p_product_id text,
  p_delta integer,
  p_reason text,
  p_reference_id text default null,
  p_note text default null,
  p_actor text default 'system'
)
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  prev_qty integer;
  next_qty integer;
begin
  select stock_quantity into prev_qty
  from public.admin_products
  where id = p_product_id
  for update;

  if prev_qty is null then
    raise exception 'Produit introuvable : %', p_product_id;
  end if;

  next_qty := prev_qty + p_delta;
  if next_qty < 0 then
    raise exception 'Stock insuffisant pour % (disponible: %, demandé: %)', p_product_id, prev_qty, abs(p_delta);
  end if;

  update public.admin_products
  set stock_quantity = next_qty, in_stock = (next_qty > 0), updated_at = now()
  where id = p_product_id;

  insert into public.stock_movements (
    product_id, quantity_delta, previous_quantity, new_quantity, reason, reference_id, note, created_by
  ) values (
    p_product_id, p_delta, prev_qty, next_qty, p_reason, p_reference_id, p_note, p_actor
  );

  return next_qty;
end;
$$;

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================

create or replace function public.fn_is_admin()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.admin_users au
    where au.active = true
      and (
        au.auth_user_id = auth.uid()
        or lower(au.email) = lower(coalesce(auth.jwt()->>'email', ''))
      )
  );
$$;

alter table public.admin_categories enable row level security;
alter table public.admin_brands enable row level security;
alter table public.brand_categories enable row level security;
alter table public.admin_products enable row level security;
alter table public.admin_promotions enable row level security;
alter table public.promotion_products enable row level security;
alter table public.admin_customers enable row level security;
alter table public.admin_orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_status_history enable row level security;
alter table public.payments enable row level security;
alter table public.stock_movements enable row level security;
alter table public.store_settings enable row level security;
alter table public.admin_users enable row level security;

-- Politiques Catalogue Public (visiteurs : lecture seule des éléments actifs non supprimés)
drop policy if exists "Public read categories" on public.admin_categories;
create policy "Public read categories" on public.admin_categories
  for select using (active = true and deleted_at is null);

drop policy if exists "Public read brands" on public.admin_brands;
create policy "Public read brands" on public.admin_brands
  for select using (active = true and deleted_at is null);

drop policy if exists "Public read brand_categories" on public.brand_categories;
create policy "Public read brand_categories" on public.brand_categories
  for select using (true);

drop policy if exists "Public read products" on public.admin_products;
create policy "Public read products" on public.admin_products
  for select using (active = true and deleted_at is null);

drop policy if exists "Public read promotions" on public.admin_promotions;
create policy "Public read promotions" on public.admin_promotions
  for select using (active = true and deleted_at is null);

drop policy if exists "Public read promotion_products" on public.promotion_products;
create policy "Public read promotion_products" on public.promotion_products
  for select using (true);

drop policy if exists "Public read settings" on public.store_settings;
create policy "Public read settings" on public.store_settings
  for select using (id = 'default');

-- Politiques Données Privées (Clients uniquement sur leurs commandes si authentifiés)
drop policy if exists "Customer read own profile" on public.admin_customers;
create policy "Customer read own profile" on public.admin_customers
  for select using (auth_user_id is not null and auth_user_id = auth.uid());

drop policy if exists "Customer read own orders" on public.admin_orders;
create policy "Customer read own orders" on public.admin_orders
  for select using (
    exists (
      select 1 from public.admin_customers c
      where c.id = admin_orders.customer_id
        and c.auth_user_id is not null
        and c.auth_user_id = auth.uid()
    )
  );

drop policy if exists "Customer read own order items" on public.order_items;
create policy "Customer read own order items" on public.order_items
  for select using (
    exists (
      select 1 from public.admin_orders o
      join public.admin_customers c on c.id = o.customer_id
      where o.id = order_items.order_id
        and c.auth_user_id is not null
        and c.auth_user_id = auth.uid()
    )
  );

-- Politiques Administrateurs authentifiés (Supabase Auth + table admin_users)
drop policy if exists "Admin full categories" on public.admin_categories;
create policy "Admin full categories" on public.admin_categories
  for all using (public.fn_is_admin()) with check (public.fn_is_admin());

drop policy if exists "Admin full brands" on public.admin_brands;
create policy "Admin full brands" on public.admin_brands
  for all using (public.fn_is_admin()) with check (public.fn_is_admin());

drop policy if exists "Admin full brand_categories" on public.brand_categories;
create policy "Admin full brand_categories" on public.brand_categories
  for all using (public.fn_is_admin()) with check (public.fn_is_admin());

drop policy if exists "Admin full products" on public.admin_products;
create policy "Admin full products" on public.admin_products
  for all using (public.fn_is_admin()) with check (public.fn_is_admin());

drop policy if exists "Admin full promotions" on public.admin_promotions;
create policy "Admin full promotions" on public.admin_promotions
  for all using (public.fn_is_admin()) with check (public.fn_is_admin());

drop policy if exists "Admin full promotion_products" on public.promotion_products;
create policy "Admin full promotion_products" on public.promotion_products
  for all using (public.fn_is_admin()) with check (public.fn_is_admin());

drop policy if exists "Admin full customers" on public.admin_customers;
create policy "Admin full customers" on public.admin_customers
  for all using (public.fn_is_admin()) with check (public.fn_is_admin());

drop policy if exists "Admin full orders" on public.admin_orders;
create policy "Admin full orders" on public.admin_orders
  for all using (public.fn_is_admin()) with check (public.fn_is_admin());

drop policy if exists "Admin full order_items" on public.order_items;
create policy "Admin full order_items" on public.order_items
  for all using (public.fn_is_admin()) with check (public.fn_is_admin());

drop policy if exists "Admin full order_status_history" on public.order_status_history;
create policy "Admin full order_status_history" on public.order_status_history
  for all using (public.fn_is_admin()) with check (public.fn_is_admin());

drop policy if exists "Admin full payments" on public.payments;
create policy "Admin full payments" on public.payments
  for all using (public.fn_is_admin()) with check (public.fn_is_admin());

drop policy if exists "Admin full stock_movements" on public.stock_movements;
create policy "Admin full stock_movements" on public.stock_movements
  for all using (public.fn_is_admin()) with check (public.fn_is_admin());

drop policy if exists "Admin full settings" on public.store_settings;
create policy "Admin full settings" on public.store_settings
  for all using (public.fn_is_admin()) with check (public.fn_is_admin());

drop policy if exists "Admin read admin_users" on public.admin_users;
create policy "Admin read admin_users" on public.admin_users
  for select using (public.fn_is_admin());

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

-- ============================================================================
-- Migration 004 : Support multilingue (fr / en / ar) sans duplication métier
-- Conserve une seule entité produit/catégorie/marque/promotion/commande/stock.
-- Repli automatique vers le français si une traduction en/ar est absente.
-- ============================================================================

alter table if exists public.admin_categories
  add column if not exists translations jsonb not null default '{}'::jsonb;

alter table if exists public.admin_brands
  add column if not exists translations jsonb not null default '{}'::jsonb;

alter table if exists public.admin_products
  add column if not exists translations jsonb not null default '{}'::jsonb;

alter table if exists public.admin_promotions
  add column if not exists translations jsonb not null default '{}'::jsonb;

-- Table relationnelle dédiée pour traductions détaillées par produit & langue
create table if not exists public.product_translations (
  product_id text not null references public.admin_products(id) on delete cascade,
  locale text not null check (locale in ('fr', 'en', 'ar')),
  name text,
  short_description text,
  description text,
  highlights jsonb not null default '[]'::jsonb,
  specs jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (product_id, locale)
);

drop trigger if exists trg_product_translations_updated_at on public.product_translations;
create trigger trg_product_translations_updated_at
  before update on public.product_translations
  for each row execute function public.fn_set_updated_at();

alter table public.product_translations enable row level security;

drop policy if exists "Public read product_translations" on public.product_translations;
create policy "Public read product_translations" on public.product_translations
  for select using (
    exists (
      select 1 from public.admin_products p
      where p.id = product_translations.product_id
        and p.active = true
        and p.deleted_at is null
    )
  );

drop policy if exists "Admin full product_translations" on public.product_translations;
create policy "Admin full product_translations" on public.product_translations
  for all using (public.fn_is_admin()) with check (public.fn_is_admin());

-- ============================================================================
-- Migration 005 : Comptes Clients Facultatifs, Profils, Adresses & RLS Sécurisée
-- ============================================================================

-- 1. Colonnes requises (non destructives) et index unique sur admin_customers.auth_user_id
alter table public.admin_customers
  add column if not exists auth_user_id uuid,
  add column if not exists email text,
  add column if not exists updated_at timestamptz not null default now(),
  add column if not exists deleted_at timestamptz;

create unique index if not exists idx_admin_customers_auth_user_id_unique
  on public.admin_customers (auth_user_id)
  where auth_user_id is not null;

-- 2. Colonnes requises et association des commandes à auth.users(id) (null pour les commandes invitées)
alter table public.admin_orders
  add column if not exists customer_id text references public.admin_customers(id) on delete set null,
  add column if not exists user_id uuid references auth.users(id) on delete set null,
  add column if not exists deleted_at timestamptz,
  add column if not exists subtotal_da numeric(12, 2) not null default 0,
  add column if not exists shipping_fee_da numeric(12, 2) not null default 0,
  add column if not exists declared_advance_da numeric(12, 2) not null default 0;

create index if not exists idx_admin_orders_user_id
  on public.admin_orders (user_id)
  where user_id is not null;

-- Rétro-remplissage non destructif pour d'éventuelles commandes déjà liées via admin_customers.auth_user_id
update public.admin_orders o
set user_id = c.auth_user_id
from public.admin_customers c
where o.customer_id = c.id
  and o.user_id is null
  and c.auth_user_id is not null;

-- 3. Table des profils clients connectés (1 profil par compte Supabase Auth)
create table if not exists public.customer_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  customer_id text references public.admin_customers(id) on delete set null,
  full_name text not null,
  phone text not null default '',
  email text not null,
  wilaya text not null default '16 - Alger',
  commune text not null default '',
  address text not null default '',
  instructions text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_customer_profiles_updated_at on public.customer_profiles;
create trigger trg_customer_profiles_updated_at
  before update on public.customer_profiles
  for each row execute function public.fn_set_updated_at();

-- 4. Table des adresses de livraison enregistrées du client
create table if not exists public.customer_addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  label text not null default 'Domicile',
  full_name text not null,
  phone text not null,
  wilaya text not null,
  commune text not null default '',
  address text not null,
  instructions text not null default '',
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_customer_addresses_user_id
  on public.customer_addresses (user_id, is_default desc, created_at desc);

drop trigger if exists trg_customer_addresses_updated_at on public.customer_addresses;
create trigger trg_customer_addresses_updated_at
  before update on public.customer_addresses
  for each row execute function public.fn_set_updated_at();

-- 5. Liaison propre et sans doublon entre Supabase Auth, admin_customers et customer_profiles
create or replace function public.fn_link_customer_account(
  p_user_id uuid,
  p_full_name text,
  p_phone text,
  p_email text,
  p_wilaya text default '16 - Alger',
  p_commune text default '',
  p_address text default '',
  p_instructions text default ''
)
returns text
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_customer_id text;
  v_clean_phone text;
  v_clean_email text;
begin
  v_clean_phone := regexp_replace(coalesce(p_phone, ''), '\s+', '', 'g');
  v_clean_email := lower(btrim(coalesce(p_email, '')));

  -- 1. Déjà lié à cet auth_user_id
  select id into v_customer_id
  from public.admin_customers
  where auth_user_id = p_user_id
    and deleted_at is null
  limit 1;

  -- 2. Sinon recherche par téléphone ou e-mail existant (ex: ancienne commande invitée)
  if v_customer_id is null and v_clean_phone <> '' then
    select id into v_customer_id
    from public.admin_customers
    where deleted_at is null
      and (auth_user_id is null or auth_user_id = p_user_id)
      and regexp_replace(phone, '\s+', '', 'g') = v_clean_phone
    order by created_at asc
    limit 1;
  end if;

  if v_customer_id is null and v_clean_email <> '' then
    select id into v_customer_id
    from public.admin_customers
    where deleted_at is null
      and (auth_user_id is null or auth_user_id = p_user_id)
      and lower(coalesce(email, '')) = v_clean_email
    order by created_at asc
    limit 1;
  end if;

  if v_customer_id is not null then
    update public.admin_customers
    set
      auth_user_id = coalesce(auth_user_id, p_user_id),
      full_name = coalesce(nullif(btrim(p_full_name), ''), full_name),
      phone = coalesce(nullif(btrim(p_phone), ''), phone),
      email = coalesce(nullif(v_clean_email, ''), email),
      wilaya = coalesce(nullif(btrim(p_wilaya), ''), wilaya),
      commune = coalesce(nullif(btrim(p_commune), ''), commune),
      address = coalesce(nullif(btrim(p_address), ''), address),
      updated_at = now()
    where id = v_customer_id;
  else
    v_customer_id := 'cust-' || replace(p_user_id::text, '-', '');
    insert into public.admin_customers (
      id, auth_user_id, full_name, phone, email, wilaya, commune, address, is_demo
    ) values (
      v_customer_id,
      p_user_id,
      coalesce(nullif(btrim(p_full_name), ''), 'Client'),
      coalesce(btrim(p_phone), ''),
      nullif(v_clean_email, ''),
      coalesce(nullif(btrim(p_wilaya), ''), '16 - Alger'),
      coalesce(btrim(p_commune), ''),
      coalesce(btrim(p_address), ''),
      false
    )
    on conflict (id) do update set
      auth_user_id = excluded.auth_user_id,
      full_name = coalesce(nullif(excluded.full_name, ''), public.admin_customers.full_name),
      phone = coalesce(nullif(excluded.phone, ''), public.admin_customers.phone),
      email = coalesce(excluded.email, public.admin_customers.email),
      updated_at = now();
  end if;

  -- Met à jour ou crée le profil client
  insert into public.customer_profiles (
    user_id, customer_id, full_name, phone, email, wilaya, commune, address, instructions
  ) values (
    p_user_id,
    v_customer_id,
    coalesce(nullif(btrim(p_full_name), ''), 'Client'),
    coalesce(btrim(p_phone), ''),
    v_clean_email,
    coalesce(nullif(btrim(p_wilaya), ''), '16 - Alger'),
    coalesce(btrim(p_commune), ''),
    coalesce(btrim(p_address), ''),
    coalesce(btrim(p_instructions), '')
  )
  on conflict (user_id) do update set
    customer_id = coalesce(excluded.customer_id, public.customer_profiles.customer_id),
    full_name = coalesce(nullif(excluded.full_name, ''), public.customer_profiles.full_name),
    phone = coalesce(nullif(excluded.phone, ''), public.customer_profiles.phone),
    email = coalesce(nullif(excluded.email, ''), public.customer_profiles.email),
    wilaya = coalesce(nullif(excluded.wilaya, ''), public.customer_profiles.wilaya),
    commune = excluded.commune,
    address = excluded.address,
    instructions = excluded.instructions,
    updated_at = now();

  -- Rattache les commandes passées précédemment avec ce customer_id au compte Auth
  update public.admin_orders
  set user_id = p_user_id
  where customer_id = v_customer_id
    and user_id is null;

  return v_customer_id;
end;
$$;

-- 6. Trigger automatique à l'inscription dans auth.users
create or replace function public.fn_handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_full_name text;
  v_phone text;
  v_is_admin boolean := false;
begin
  -- Ne crée pas de profil client pour un compte admin déjà listé
  if to_regclass('public.admin_users') is not null then
    execute 'select exists (select 1 from public.admin_users where auth_user_id = $1 or lower(email) = lower($2))'
      into v_is_admin
      using new.id, coalesce(new.email, '');
    if v_is_admin then
      return new;
    end if;
  end if;

  v_full_name := coalesce(nullif(btrim(new.raw_user_meta_data->>'full_name'), ''), split_part(coalesce(new.email, 'Client'), '@', 1));
  v_phone := coalesce(btrim(new.raw_user_meta_data->>'phone'), '');

  perform public.fn_link_customer_account(
    new.id,
    v_full_name,
    v_phone,
    coalesce(new.email, ''),
    coalesce(nullif(btrim(new.raw_user_meta_data->>'wilaya'), ''), '16 - Alger'),
    coalesce(btrim(new.raw_user_meta_data->>'commune'), ''),
    coalesce(btrim(new.raw_user_meta_data->>'address'), ''),
    coalesce(btrim(new.raw_user_meta_data->>'instructions'), '')
  );

  return new;
end;
$$;

drop trigger if exists trg_auth_user_created_customer on auth.users;
create trigger trg_auth_user_created_customer
  after insert on auth.users
  for each row execute function public.fn_handle_new_auth_user();

-- 7. Mise à jour de rpc_create_storefront_order pour lier user_id sans casser les commandes invitées
create or replace function public.rpc_create_storefront_order(
  p_order jsonb,
  p_items jsonb
)
returns text
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_order_id text;
  v_ref text;
  v_phone text;
  v_user_id uuid;
  v_customer_id text;
  v_item jsonb;
  v_prod record;
  v_qty integer;
  v_unit_price numeric(12, 2);
  v_subtotal numeric(12, 2) := 0;
  v_shipping numeric(12, 2);
  v_total numeric(12, 2);
  v_declared_advance numeric(12, 2);
  v_formula smallint;
  v_method text;
begin
  v_ref := nullif(btrim(coalesce(p_order->>'reference', '')), '');
  if v_ref is not null and exists (select 1 from public.admin_orders where reference = v_ref) then
    select id into v_order_id from public.admin_orders where reference = v_ref;
    return v_order_id;
  end if;

  v_order_id := coalesce(nullif(p_order->>'id', ''), 'sf-' || coalesce(v_ref, gen_random_uuid()::text));
  v_phone := regexp_replace(coalesce(p_order->'customer'->>'phone', ''), '\s+', '', 'g');
  v_user_id := nullif(btrim(coalesce(p_order->>'userId', '')), '')::uuid;

  if v_user_id is not null then
    v_customer_id := public.fn_link_customer_account(
      v_user_id,
      coalesce(p_order->'customer'->>'fullName', 'Client'),
      coalesce(p_order->'customer'->>'phone', ''),
      coalesce(p_order->'customer'->>'email', ''),
      coalesce(p_order->'customer'->>'wilaya', '16 - Alger'),
      coalesce(p_order->'customer'->>'commune', ''),
      coalesce(p_order->'customer'->>'address', ''),
      coalesce(p_order->'customer'->>'instructions', '')
    );
  else
    select id into v_customer_id
    from public.admin_customers
    where regexp_replace(phone, '\s+', '', 'g') = v_phone
    limit 1;

    if v_customer_id is null then
      v_customer_id := 'cust-' || coalesce(nullif(v_phone, ''), gen_random_uuid()::text);
      insert into public.admin_customers (
        id, full_name, phone, email, wilaya, commune, address, is_demo
      ) values (
        v_customer_id,
        coalesce(p_order->'customer'->>'fullName', 'Client'),
        coalesce(p_order->'customer'->>'phone', ''),
        nullif(p_order->'customer'->>'email', ''),
        coalesce(p_order->'customer'->>'wilaya', ''),
        coalesce(p_order->'customer'->>'commune', ''),
        coalesce(p_order->'customer'->>'address', ''),
        false
      )
      on conflict (id) do nothing;
    end if;
  end if;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := greatest(1, coalesce((v_item->>'quantity')::integer, 1));
    select id, slug, name, brand, sku, image, price_da, warranty_months, stock_quantity
    into v_prod
    from public.admin_products
    where id = (v_item->'product'->>'id') or slug = (v_item->'product'->>'slug')
    limit 1;

    if v_prod.id is not null then
      v_unit_price := v_prod.price_da;
      -- Décrément atomique du stock (verrouillage FOR UPDATE + exception si stock insuffisant)
      perform public.rpc_adjust_product_stock(
        v_prod.id,
        -v_qty,
        'order_created',
        coalesce(v_ref, v_order_id),
        'Réservation commande boutique',
        'storefront'
      );
    else
      v_unit_price := coalesce((v_item->'product'->>'priceDA')::numeric, 0);
    end if;

    v_subtotal := v_subtotal + (v_unit_price * v_qty);
  end loop;

  v_shipping := greatest(0, coalesce((p_order->>'shippingFeeDA')::numeric, 0));
  v_total := case
    when v_subtotal > 0 then v_subtotal + v_shipping
    else greatest(0, coalesce((p_order->>'totalDA')::numeric, 0))
  end;
  v_declared_advance := greatest(0, coalesce((p_order->>'declaredAdvanceDA')::numeric, 0));
  v_formula := coalesce((p_order->>'formula')::smallint, 1);

  insert into public.admin_orders (
    id, reference, customer_id, user_id, status, payment_status, formula, customer, items,
    subtotal_da, shipping_fee_da, total_da, declared_advance_da, paid_da, remaining_da,
    currency, total_eur, advance_eur, rest_eur,
    cash_payment_method, advance_payment_method, balance_method,
    baridimob_ref, receipt_file_name, baridimob_payer, edahabia_payer, international_payer,
    due_date_label, installment_months, installment_paid_months, preferred_installment_channel,
    notes, is_demo, source
  ) values (
    v_order_id,
    coalesce(v_ref, ''),
    v_customer_id,
    v_user_id,
    'en_attente',
    'en_attente',
    v_formula,
    p_order->'customer',
    p_items,
    case when v_subtotal > 0 then v_subtotal else v_total end,
    v_shipping,
    v_total,
    v_declared_advance,
    0,
    v_total,
    coalesce(p_order->>'currency', 'DZD'),
    nullif(p_order->>'totalEUR', '')::numeric,
    nullif(p_order->>'advanceEUR', '')::numeric,
    nullif(p_order->>'restEUR', '')::numeric,
    p_order->>'cashPaymentMethod',
    p_order->>'advancePaymentMethod',
    p_order->>'balanceMethod',
    p_order->>'baridimobRef',
    p_order->>'receiptFileName',
    p_order->'baridimobPayer',
    p_order->'edahabiaPayer',
    p_order->'internationalPayer',
    p_order->>'dueDateLabel',
    nullif(p_order->>'installmentMonths', '')::integer,
    nullif(p_order->>'installmentPaidMonths', '')::integer,
    p_order->>'preferredInstallmentChannel',
    coalesce(p_order->>'notes', 'Commande enregistrée depuis la boutique publique.'),
    false,
    'storefront'
  );

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := greatest(1, coalesce((v_item->>'quantity')::integer, 1));
    select id, slug, name, brand, sku, image, price_da, warranty_months
    into v_prod
    from public.admin_products
    where id = (v_item->'product'->>'id') or slug = (v_item->'product'->>'slug')
    limit 1;

    v_unit_price := coalesce(v_prod.price_da, (v_item->'product'->>'priceDA')::numeric, 0);

    insert into public.order_items (
      order_id, product_id, product_slug, product_name, brand, sku, image,
      formula, selected_color, quantity, unit_price_da, line_total_da, warranty_months
    ) values (
      v_order_id,
      v_prod.id,
      coalesce(v_prod.slug, v_item->'product'->>'slug', ''),
      coalesce(v_prod.name, v_item->'product'->>'name', 'Produit'),
      coalesce(v_prod.brand, v_item->'product'->>'brand', ''),
      v_prod.sku,
      coalesce(v_prod.image, v_item->'product'->>'image', ''),
      coalesce((v_item->>'formula')::smallint, v_formula),
      v_item->>'selectedColor',
      v_qty,
      v_unit_price,
      v_unit_price * v_qty,
      coalesce(v_prod.warranty_months, (v_item->'product'->>'warrantyMonths')::integer, 0)
    );
  end loop;

  v_method := coalesce(
    case
      when v_formula = 1 then p_order->>'cashPaymentMethod'
      when v_formula = 2 then p_order->>'advancePaymentMethod'
      else 'facilite_3m'
    end,
    'cod'
  );

  insert into public.payments (
    order_id, customer_id, amount, currency, amount_da_equivalent,
    payment_method, transaction_ref, status, notes
  ) values (
    v_order_id,
    v_customer_id,
    case
      when coalesce(p_order->>'currency', 'DZD') = 'EUR' then
        case
          when v_formula = 2 and nullif(p_order->>'advanceEUR', '') is not null
            then (p_order->>'advanceEUR')::numeric
          when nullif(p_order->>'totalEUR', '') is not null
            then (p_order->>'totalEUR')::numeric
          else case when v_formula = 2 and v_declared_advance > 0 then v_declared_advance else v_total end
        end
      else
        case when v_formula = 2 and v_declared_advance > 0 then v_declared_advance else v_total end
    end,
    coalesce(p_order->>'currency', 'DZD'),
    case when v_formula = 2 and v_declared_advance > 0 then v_declared_advance else v_total end,
    v_method,
    p_order->>'baridimobRef',
    'en_attente',
    'En attente de vérification / encaissement'
  );

  return v_order_id;
end;
$$;

-- 8. Politiques RLS strictes pour l'espace client
alter table public.customer_profiles enable row level security;
alter table public.customer_addresses enable row level security;

-- Profil client : seul le propriétaire (auth.uid() = user_id) peut lire, créer ou modifier son profil
drop policy if exists "Customer read own customer_profile" on public.customer_profiles;
create policy "Customer read own customer_profile" on public.customer_profiles
  for select using (auth.uid() = user_id);

drop policy if exists "Customer insert own customer_profile" on public.customer_profiles;
create policy "Customer insert own customer_profile" on public.customer_profiles
  for insert with check (auth.uid() = user_id);

drop policy if exists "Customer update own customer_profile" on public.customer_profiles;
create policy "Customer update own customer_profile" on public.customer_profiles
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Admin full customer_profiles" on public.customer_profiles;
create policy "Admin full customer_profiles" on public.customer_profiles
  for all using (public.fn_is_admin()) with check (public.fn_is_admin());

-- Adresses client : seul le propriétaire (auth.uid() = user_id) peut gérer ses adresses
drop policy if exists "Customer manage own addresses" on public.customer_addresses;
create policy "Customer manage own addresses" on public.customer_addresses
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Admin full customer_addresses" on public.customer_addresses;
create policy "Admin full customer_addresses" on public.customer_addresses
  for all using (public.fn_is_admin()) with check (public.fn_is_admin());

-- Commandes & lignes : lecture stricte par user_id ou admin_customers.auth_user_id
drop policy if exists "Customer read own orders" on public.admin_orders;
create policy "Customer read own orders" on public.admin_orders
  for select using (
    (user_id is not null and user_id = auth.uid())
    or exists (
      select 1 from public.admin_customers c
      where c.id = admin_orders.customer_id
        and c.auth_user_id is not null
        and c.auth_user_id = auth.uid()
    )
  );

do $$
begin
  if to_regclass('public.order_items') is not null then
    execute 'drop policy if exists "Customer read own order items" on public.order_items';
    execute $p$
      create policy "Customer read own order items" on public.order_items
        for select using (
          exists (
            select 1 from public.admin_orders o
            left join public.admin_customers c on c.id = o.customer_id
            where o.id = order_items.order_id
              and (
                (o.user_id is not null and o.user_id = auth.uid())
                or (c.auth_user_id is not null and c.auth_user_id = auth.uid())
              )
          )
        )
    $p$;
  end if;

  if to_regclass('public.order_status_history') is not null then
    execute 'drop policy if exists "Customer read own order status history" on public.order_status_history';
    execute $p$
      create policy "Customer read own order status history" on public.order_status_history
        for select using (
          exists (
            select 1 from public.admin_orders o
            left join public.admin_customers c on c.id = o.customer_id
            where o.id = order_status_history.order_id
              and (
                (o.user_id is not null and o.user_id = auth.uid())
                or (c.auth_user_id is not null and c.auth_user_id = auth.uid())
              )
          )
        )
    $p$;
  end if;
end
$$;

-- Permet au client connecté de mettre à jour sa fiche admin_customers liée
alter table public.admin_customers enable row level security;
alter table public.admin_orders enable row level security;

drop policy if exists "Customer read own profile" on public.admin_customers;
create policy "Customer read own profile" on public.admin_customers
  for select using (auth_user_id is not null and auth_user_id = auth.uid());

drop policy if exists "Customer update own profile" on public.admin_customers;
create policy "Customer update own profile" on public.admin_customers
  for update using (auth_user_id is not null and auth_user_id = auth.uid())
  with check (auth_user_id is not null and auth_user_id = auth.uid());

-- 9. Privilèges SQL explicites (évite 42501 permission denied sur Supabase PostgREST)
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;

grant select, insert, update, delete on public.customer_profiles to authenticated;
grant select, insert, update, delete on public.customer_addresses to authenticated;
grant select, update on public.admin_customers to authenticated;
grant select on public.admin_orders to authenticated;

do $$
begin
  if to_regclass('public.order_items') is not null then
    execute 'grant select on public.order_items to authenticated';
  end if;
  if to_regclass('public.order_status_history') is not null then
    execute 'grant select on public.order_status_history to authenticated';
  end if;
  if to_regclass('public.admin_products') is not null then
    execute 'grant select on public.admin_products to anon, authenticated';
  end if;
  if to_regclass('public.admin_categories') is not null then
    execute 'grant select on public.admin_categories to anon, authenticated';
  end if;
  if to_regclass('public.admin_brands') is not null then
    execute 'grant select on public.admin_brands to anon, authenticated';
  end if;
  if to_regclass('public.admin_promotions') is not null then
    execute 'grant select on public.admin_promotions to anon, authenticated';
  end if;
  if to_regclass('public.store_settings') is not null then
    execute 'grant select on public.store_settings to anon, authenticated';
  end if;
end
$$;

-- ============================================================================
-- Migration 006 : Panier & Favoris persistés pour clients connectés + Privilèges GRANT
-- Date : 2026-12-16
-- ============================================================================

create table if not exists public.customer_cart_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id text not null,
  formula smallint not null default 1 check (formula in (1, 2, 3)),
  selected_color text not null default '',
  quantity integer not null default 1 check (quantity > 0),
  product_snapshot jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, product_id, formula, selected_color)
);

create index if not exists idx_customer_cart_items_user_id
  on public.customer_cart_items (user_id, updated_at desc);

drop trigger if exists trg_customer_cart_items_updated_at on public.customer_cart_items;
create trigger trg_customer_cart_items_updated_at
  before update on public.customer_cart_items
  for each row execute function public.fn_set_updated_at();

create table if not exists public.customer_favorites (
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

create index if not exists idx_customer_favorites_user_id
  on public.customer_favorites (user_id, created_at desc);

alter table public.customer_cart_items enable row level security;
alter table public.customer_favorites enable row level security;

drop policy if exists "Customer manage own cart" on public.customer_cart_items;
create policy "Customer manage own cart" on public.customer_cart_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Admin full customer_cart_items" on public.customer_cart_items;
create policy "Admin full customer_cart_items" on public.customer_cart_items
  for all using (public.fn_is_admin()) with check (public.fn_is_admin());

drop policy if exists "Customer manage own favorites" on public.customer_favorites;
create policy "Customer manage own favorites" on public.customer_favorites
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Admin full customer_favorites" on public.customer_favorites;
create policy "Admin full customer_favorites" on public.customer_favorites
  for all using (public.fn_is_admin()) with check (public.fn_is_admin());

grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;

grant select, insert, update, delete on public.customer_cart_items,
  public.customer_favorites to authenticated;

-- ============================================================================
-- Migration 007 : Avis clients (product_reviews) & recalcul automatique note produit
-- Date : 2026-12-16
-- ============================================================================

create table if not exists public.product_reviews (
  id uuid primary key default gen_random_uuid(),
  product_id text references public.admin_products(id) on delete set null,
  product_slug text not null,
  user_id uuid references auth.users(id) on delete set null,
  author_name text not null,
  rating smallint not null check (rating >= 1 and rating <= 5),
  comment text not null,
  verified_purchase boolean not null default false,
  approved boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_product_reviews_slug
  on public.product_reviews (product_slug, created_at desc)
  where approved = true;

create index if not exists idx_product_reviews_product_id
  on public.product_reviews (product_id);

create or replace function public.fn_recalculate_product_rating()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_slug text;
  v_avg numeric(3, 2);
  v_count integer;
begin
  -- Recalcule l'ancien produit si le slug change lors d'un UPDATE
  if tg_op = 'UPDATE' and old.product_slug is distinct from new.product_slug and old.product_slug is not null then
    select
      coalesce(round(avg(rating)::numeric, 2), 4.80),
      count(*)::integer
    into v_avg, v_count
    from public.product_reviews
    where product_slug = old.product_slug and approved = true;

    update public.admin_products
    set
      rating = case when v_count > 0 then v_avg else 4.80 end,
      review_count = v_count,
      updated_at = now()
    where slug = old.product_slug;
  end if;

  v_slug := coalesce(new.product_slug, old.product_slug);
  if v_slug is null then
    return coalesce(new, old);
  end if;

  select
    coalesce(round(avg(rating)::numeric, 2), 4.80),
    count(*)::integer
  into v_avg, v_count
  from public.product_reviews
  where product_slug = v_slug and approved = true;

  update public.admin_products
  set
    rating = case when v_count > 0 then v_avg else 4.80 end,
    review_count = v_count,
    updated_at = now()
  where slug = v_slug;

  return coalesce(new, old);
end;
$$;

drop trigger if exists trg_product_reviews_recalc_rating on public.product_reviews;
create trigger trg_product_reviews_recalc_rating
  after insert or update or delete on public.product_reviews
  for each row execute function public.fn_recalculate_product_rating();

alter table public.product_reviews enable row level security;

drop policy if exists "Public read approved product_reviews" on public.product_reviews;
create policy "Public read approved product_reviews" on public.product_reviews
  for select using (approved = true);

-- Toutes les insertions d'avis passent par l'API validée (/api/products/[slug]/reviews via service_role)
drop policy if exists "Authenticated insert own product_reviews" on public.product_reviews;

drop policy if exists "Admin full product_reviews" on public.product_reviews;
create policy "Admin full product_reviews" on public.product_reviews
  for all using (public.fn_is_admin()) with check (public.fn_is_admin());

grant select on public.product_reviews to anon, authenticated;
revoke insert, update, delete on public.product_reviews from anon, authenticated;
grant all on public.product_reviews to service_role;

-- ============================================================================
-- Durcissement Sécurité : Restriction REVOKE EXECUTE sur les fonctions SECURITY DEFINER
-- Empêche les appels directs par anon / authenticated ; seul service_role peut les exécuter.
-- ============================================================================

revoke all on function public.rpc_adjust_product_stock(text, integer, text, text, text, text) from public, anon, authenticated;
grant execute on function public.rpc_adjust_product_stock(text, integer, text, text, text, text) to service_role;

revoke all on function public.rpc_create_storefront_order(jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.rpc_create_storefront_order(jsonb, jsonb) to service_role;

revoke all on function public.fn_link_customer_account(uuid, text, text, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.fn_link_customer_account(uuid, text, text, text, text, text, text, text) to service_role;

revoke all on function public.fn_handle_new_auth_user() from public, anon, authenticated;
grant execute on function public.fn_handle_new_auth_user() to service_role;

revoke all on function public.fn_recalculate_product_rating() from public, anon, authenticated;
grant execute on function public.fn_recalculate_product_rating() to service_role;

-- Privilèges explicites finaux sur le catalogue public (lecture seule) et service_role
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;

grant select on public.admin_categories, public.admin_brands, public.brand_categories,
  public.admin_products, public.admin_promotions, public.promotion_products,
  public.product_translations, public.store_settings, public.product_reviews
  to anon, authenticated;

grant execute on function public.fn_is_admin() to anon, authenticated, service_role;

-- Recharge immédiate du cache PostgREST
notify pgrst, 'reload schema';

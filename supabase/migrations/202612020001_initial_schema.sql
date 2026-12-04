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

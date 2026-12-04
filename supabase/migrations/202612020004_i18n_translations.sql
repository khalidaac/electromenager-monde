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

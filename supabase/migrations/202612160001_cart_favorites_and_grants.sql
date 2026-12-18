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

notify pgrst, 'reload schema';

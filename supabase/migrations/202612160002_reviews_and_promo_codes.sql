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

notify pgrst, 'reload schema';

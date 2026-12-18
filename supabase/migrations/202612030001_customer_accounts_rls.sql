-- ============================================================================
-- Migration : Comptes Clients Facultatifs, Profils, Adresses & RLS Sécurisée
-- Date : 2026-12-03
-- ============================================================================

-- 0. Helpers idempotents (au cas où 202612020002 n'aurait pas encore été appliquée)
create or replace function public.fn_set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
begin
  if not exists (
    select 1
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'fn_is_admin'
  ) then
    execute $fn$
      create function public.fn_is_admin()
      returns boolean
      language plpgsql
      stable
      security definer
      as $body$
      declare
        v_is_admin boolean := false;
      begin
        if to_regclass('public.admin_users') is not null then
          execute 'select exists (
            select 1 from public.admin_users au
            where au.active = true
              and (au.auth_user_id = auth.uid() or lower(au.email) = lower(coalesce(auth.jwt()->>''email'', '''')))
          )' into v_is_admin;
        end if;
        return coalesce(v_is_admin, false);
      end;
      $body$;
    $fn$;
  end if;
end
$$;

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

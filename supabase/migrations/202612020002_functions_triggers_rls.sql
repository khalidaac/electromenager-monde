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

-- 7. Transaction atomique de création de commande boutique + stock + paiement initial
create or replace function public.rpc_create_storefront_order(
  p_order jsonb,
  p_items jsonb
)
returns text
language plpgsql
security definer
as $$
declare
  v_order_id text;
  v_ref text;
  v_phone text;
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
    -- Évite les doublons si le client soumet deux fois la même référence
    select id into v_order_id from public.admin_orders where reference = v_ref;
    return v_order_id;
  end if;

  v_order_id := coalesce(nullif(p_order->>'id', ''), 'sf-' || coalesce(v_ref, gen_random_uuid()::text));
  v_phone := regexp_replace(coalesce(p_order->'customer'->>'phone', ''), '\s+', '', 'g');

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

  -- Vérification et calcul des lignes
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
      -- Décrément atomique du stock si le produit est suivi en base
      if v_prod.stock_quantity >= v_qty then
        perform public.rpc_adjust_product_stock(
          v_prod.id,
          -v_qty,
          'order_created',
          coalesce(v_ref, v_order_id),
          'Réservation commande boutique',
          'storefront'
        );
      end if;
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

  -- IMPORTANT : Ne jamais marquer une commande comme payée au seul choix du moyen de paiement
  insert into public.admin_orders (
    id, reference, customer_id, status, payment_status, formula, customer, items,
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

  -- Enregistrement des lignes immuables order_items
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
      coalesce(v_prod.warranty_months, (v_item->'product'->>'warrantyMonths')::integer, 12)
    );
  end loop;

  -- Création d'une intention de paiement en attente de validation admin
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
    case when v_formula = 2 and v_declared_advance > 0 then v_declared_advance else v_total end,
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

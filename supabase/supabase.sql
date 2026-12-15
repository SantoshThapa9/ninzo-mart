-- Ninzo Mart - complete Supabase schema (safe to rerun)
create extension if not exists pgcrypto with schema extensions;
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null,
  image text not null default '',
  account_type text not null default 'user'
    check (account_type in ('user', 'seller', 'admin')),
  is_suspended boolean not null default false,
  store_name text not null default '',
  store_description text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles
  add column if not exists is_suspended boolean not null default false;

create table if not exists public.seller_applications (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  store_name text not null,
  store_description text not null default '',
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);
create index if not exists seller_applications_pending_created_at_idx
  on public.seller_applications (created_at desc)
  where status = 'pending';

create table if not exists private.role_access_codes (
  account_type text primary key check (account_type in ('seller', 'admin')),
  password_hash text not null
);
alter table private.role_access_codes enable row level security;
revoke all on table private.role_access_codes from public, anon, authenticated;

create table if not exists private.role_access_attempts (
  user_id uuid not null references auth.users (id) on delete cascade,
  account_type text not null check (account_type in ('seller', 'admin')),
  attempts integer not null default 0,
  window_started_at timestamptz not null default now(),
  locked_until timestamptz,
  primary key (user_id, account_type)
);
alter table private.role_access_attempts enable row level security;
revoke all on table private.role_access_attempts from public, anon, authenticated;

create table if not exists private.admin_sessions (
  session_id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  verified_until timestamptz not null
);
alter table private.admin_sessions enable row level security;
revoke all on table private.admin_sessions from public, anon, authenticated;

create table if not exists private.payment_proof_secrets (
  name text primary key,
  secret text not null
);
alter table private.payment_proof_secrets enable row level security;
revoke all on table private.payment_proof_secrets
  from public, anon, authenticated;

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  slug text unique,
  price numeric(12, 2) not null default 0 check (price >= 0),
  new_price numeric(12, 2) check (new_price is null or new_price >= 0),
  image_url text not null default '',
  image text not null default '',
  images text[] not null default '{}',
  description text not null default '',
  category text not null default 'All',
  series text not null default 'Classic',
  collection text not null default 'Classic',
  in_stock boolean not null default true,
  stock_quantity integer not null default 1 check (stock_quantity >= 0),
  rating numeric(2, 1) not null default 0 check (rating between 0 and 5),
  review_count integer not null default 0 check (review_count >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.products
  add column if not exists stock_quantity integer;
alter table public.products
  alter column stock_quantity set default 1;
update public.products
set stock_quantity = 1
where stock_quantity is null;
alter table public.products
  alter column stock_quantity set not null;
do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'products_stock_quantity_check'
      and conrelid = 'public.products'::regclass
  ) then
    alter table public.products
      add constraint products_stock_quantity_check
      check (stock_quantity >= 0);
  end if;
end
$$;
update public.products
set in_stock = stock_quantity > 0;

create index if not exists products_seller_created_at_idx
  on public.products (seller_id, created_at desc);
create index if not exists products_category_idx on public.products (category);
create index if not exists products_series_idx on public.products (series);
create index if not exists products_price_idx on public.products (price);
create index if not exists products_created_at_idx on public.products (created_at desc);
create index if not exists products_rating_idx on public.products (rating desc);
update public.products set in_stock = stock_quantity > 0;

create table if not exists public.cart_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  product_id uuid references public.products (id) on delete cascade,
  external_product_id text,
  snapshot jsonb not null default '{}'::jsonb,
  quantity integer not null default 1 check (quantity > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, product_id)
);
alter table public.cart_items alter column product_id drop not null;
alter table public.cart_items add column if not exists external_product_id text;
alter table public.cart_items add column if not exists snapshot jsonb not null default '{}'::jsonb;
create index if not exists cart_items_product_id_idx
  on public.cart_items (product_id);

create table if not exists public.wishlist_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  product_id uuid references public.products (id) on delete cascade,
  external_product_id text,
  snapshot jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (user_id, product_id)
);
alter table public.wishlist_items alter column product_id drop not null;
alter table public.wishlist_items add column if not exists external_product_id text;
alter table public.wishlist_items add column if not exists snapshot jsonb not null default '{}'::jsonb;

create unique index if not exists cart_items_user_external_product_unique
  on public.cart_items (user_id, external_product_id)
  where external_product_id is not null;
create unique index if not exists wishlist_items_user_external_product_unique
  on public.wishlist_items (user_id, external_product_id)
  where external_product_id is not null;

update public.products set in_stock = stock_quantity > 0;
create index if not exists wishlist_items_product_id_idx
  on public.wishlist_items (product_id);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  total numeric(12, 2) not null check (total >= 0),
  currency text not null default 'INR',
  status text not null default 'processing'
    check (status in ('pending', 'processing', 'completed', 'cancelled')),
  payment_id text not null default '',
  payment_method text not null default 'online',
  contact_info jsonb not null default '{}'::jsonb,
  tracking text not null default 'Order confirmed',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists orders_user_created_at_idx
  on public.orders (user_id, created_at desc);
create unique index if not exists orders_payment_id_unique_idx
  on public.orders (payment_id)
  where payment_id <> '';

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  seller_id uuid references public.profiles (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  name text not null,
  price numeric(12, 2) not null check (price >= 0),
  quantity integer not null check (quantity > 0),
  image_url text not null default ''
);
create index if not exists order_items_order_id_idx
  on public.order_items (order_id);
create index if not exists order_items_seller_order_idx
  on public.order_items (seller_id, order_id);
create index if not exists order_items_product_id_idx
  on public.order_items (product_id);

alter table public.order_items alter column seller_id drop not null;

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, name, image)
  values (
    new.id,
    coalesce(
      nullif(new.raw_user_meta_data ->> 'name', ''),
      nullif(new.raw_user_meta_data ->> 'full_name', ''),
      nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
      'User'
    ),
    coalesce(
      new.raw_user_meta_data ->> 'avatar_url',
      new.raw_user_meta_data ->> 'picture',
      ''
    )
  )
  on conflict (id) do update
  set name = excluded.name,
      image = excluded.image,
      updated_at = now();
  return new;
end;
$$;
revoke all on function private.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert or update of raw_user_meta_data on auth.users
  for each row execute function private.handle_new_user();

create or replace function private.current_account_type()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select account_type
  from public.profiles
  where id = (select auth.uid())
    and not is_suspended
$$;
revoke all on function private.current_account_type() from public;
grant usage on schema private to anon, authenticated;
grant execute on function private.current_account_type() to anon, authenticated;

create or replace function private.is_admin_access()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and account_type = 'admin'
      and not is_suspended
  )
$$;
revoke all on function private.is_admin_access() from public;
grant execute on function private.is_admin_access() to authenticated;

create or replace function private.is_order_owner(p_order_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.orders
    where id = p_order_id and user_id = (select auth.uid())
  )
$$;
revoke all on function private.is_order_owner(uuid) from public;
grant execute on function private.is_order_owner(uuid) to authenticated;

create or replace function private.verify_role_password(
  p_user_id uuid,
  p_role text,
  p_access_password text
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_attempts integer;
  v_window_started_at timestamptz;
  v_locked_until timestamptz;
  v_password_hash text;
begin
  if p_user_id is null or p_user_id <> auth.uid()
     or p_role is null or p_role not in ('seller', 'admin') then
    return false;
  end if;

  insert into private.role_access_attempts (user_id, account_type)
  values (p_user_id, p_role)
  on conflict (user_id, account_type) do nothing;

  select attempts, window_started_at, locked_until
  into v_attempts, v_window_started_at, v_locked_until
  from private.role_access_attempts
  where user_id = p_user_id and account_type = p_role
  for update;

  if v_locked_until > now() then
    return false;
  end if;

  if v_window_started_at < now() - interval '15 minutes' then
    v_attempts := 0;
  end if;

  select password_hash into v_password_hash
  from private.role_access_codes
  where account_type = p_role;

  if v_password_hash is not null
     and extensions.crypt(coalesce(p_access_password, ''), v_password_hash) = v_password_hash then
    update private.role_access_attempts
    set attempts = 0, window_started_at = now(), locked_until = null
    where user_id = p_user_id and account_type = p_role;
    return true;
  end if;

  v_attempts := v_attempts + 1;
  update private.role_access_attempts
  set attempts = v_attempts,
      window_started_at = case
        when v_window_started_at < now() - interval '15 minutes' then now()
        else v_window_started_at
      end,
      locked_until = case
        when v_attempts >= 5 then now() + interval '15 minutes'
        else null
      end
  where user_id = p_user_id and account_type = p_role;

  return false;
end;
$$;
revoke all on function private.verify_role_password(uuid, text, text)
  from public, anon, authenticated;

create or replace function public.check_role_access_code(
  p_role text,
  p_access_password text
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;
  return private.verify_role_password(auth.uid(), p_role, p_access_password);
end;
$$;
revoke all on function public.check_role_access_code(text, text)
  from public, anon, authenticated;

create or replace function public.activate_account_role(
  p_role text,
  p_access_password text,
  p_store_name text default '',
  p_store_description text default ''
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;
  if p_role not in ('seller', 'admin') then
    raise exception 'Invalid account type';
  end if;
  if p_role = 'seller' and nullif(trim(p_store_name), '') is null then
    raise exception 'A store name is required for seller accounts';
  end if;
  if private.current_account_type() is distinct from 'user' then
    raise exception 'Only user accounts can activate a seller or admin role';
  end if;

  if not private.verify_role_password(v_user_id, p_role, p_access_password) then
    raise exception 'Invalid account access password';
  end if;

  update public.profiles
  set account_type = p_role,
      store_name = case when p_role = 'seller' then trim(p_store_name) else store_name end,
      store_description = case
        when p_role = 'seller' then coalesce(trim(p_store_description), '')
        else store_description
      end,
      updated_at = now()
  where id = v_user_id;

  if not found then
    raise exception 'Account profile was not found';
  end if;
end;
$$;
revoke all on function public.activate_account_role(text, text, text, text)
  from public, anon, authenticated;

create or replace function public.verify_admin_access(p_access_password text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_session_id text := auth.jwt() ->> 'session_id';
begin
  if v_user_id is null or v_session_id is null
     or private.current_account_type() is distinct from 'admin' then
    raise exception 'Admin account required';
  end if;

  if not private.verify_role_password(v_user_id, 'admin', p_access_password) then
    raise exception 'Invalid admin access password';
  end if;

  insert into private.admin_sessions (session_id, user_id, verified_until)
  values (v_session_id, v_user_id, now() + interval '1 hour')
  on conflict (session_id) do update
  set user_id = excluded.user_id,
      verified_until = excluded.verified_until;
end;
$$;
revoke all on function public.verify_admin_access(text)
  from public, anon, authenticated;

create or replace function public.register_admin_access(
  p_user_id uuid,
  p_session_id text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_user_id is null or nullif(trim(p_session_id), '') is null then
    raise exception 'A valid admin user and session are required';
  end if;
  if not exists (
    select 1
    from public.profiles
    where id = p_user_id and account_type = 'admin'
  ) then
    raise exception 'Admin account required';
  end if;

  insert into private.admin_sessions (session_id, user_id, verified_until)
  values (p_session_id, p_user_id, now() + interval '1 hour')
  on conflict (session_id) do update
  set verified_until = excluded.verified_until
  where private.admin_sessions.user_id = excluded.user_id;

  if not found then
    raise exception 'Admin session could not be verified';
  end if;
end;
$$;
revoke all on function public.register_admin_access(uuid, text)
  from public, anon, authenticated;
grant execute on function public.register_admin_access(uuid, text)
  to service_role;

create or replace function public.current_admin_verified()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.is_admin_access()
$$;
revoke all on function public.current_admin_verified() from public, anon;
grant execute on function public.current_admin_verified() to authenticated;

create or replace function public.admin_set_account_role(
  p_user_id uuid,
  p_role text,
  p_store_name text default '',
  p_store_description text default ''
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or not private.is_admin_access() then
    raise exception 'Verified admin access required';
  end if;
  if p_role is null or p_role not in ('user', 'seller') then
    raise exception 'Invalid account type';
  end if;
  if p_user_id is null or p_user_id = auth.uid() then
    raise exception 'Invalid account update';
  end if;
  if p_role = 'seller' and nullif(trim(p_store_name), '') is null then
    raise exception 'A store name is required for seller accounts';
  end if;
  if p_role = 'seller' and not exists (
    select 1
    from public.seller_applications
    where user_id = p_user_id and status = 'approved'
  ) then
    raise exception 'Seller applications must be approved before activation';
  end if;

  update public.profiles
  set account_type = p_role,
      store_name = case when p_role = 'seller' then trim(p_store_name) else store_name end,
      store_description = case
        when p_role = 'seller' then coalesce(trim(p_store_description), '')
        else store_description
      end,
      updated_at = now()
  where id = p_user_id
    and account_type in ('user', 'seller');

  if not found then
    raise exception 'Account profile was not found';
  end if;
end;
$$;
revoke all on function public.admin_set_account_role(uuid, text, text, text)
  from public, anon;
grant execute on function public.admin_set_account_role(uuid, text, text, text)
  to authenticated;

create or replace function public.admin_review_seller_application(
  p_user_id uuid,
  p_decision text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_application public.seller_applications%rowtype;
begin
  if auth.uid() is null or not private.is_admin_access() then
    raise exception 'Verified admin access required';
  end if;
  if p_decision is null or p_decision not in ('approved', 'rejected') then
    raise exception 'Invalid seller application decision';
  end if;

  select *
  into v_application
  from public.seller_applications
  where user_id = p_user_id and status = 'pending'
  for update;
  if not found then
    raise exception 'Pending seller application was not found';
  end if;

  if p_decision = 'approved' then
    update public.profiles
    set account_type = 'seller',
        store_name = v_application.store_name,
        store_description = v_application.store_description,
        updated_at = now()
    where id = p_user_id
      and account_type = 'user'
      and not is_suspended;
    if not found then
      raise exception 'Only active customer accounts can be approved';
    end if;
  end if;

  update public.seller_applications
  set status = p_decision,
      reviewed_at = now()
  where user_id = p_user_id;
end;
$$;
revoke all on function public.admin_review_seller_application(uuid, text)
  from public, anon;
grant execute on function public.admin_review_seller_application(uuid, text)
  to authenticated;

create or replace function public.admin_set_account_suspended(
  p_user_id uuid,
  p_suspended boolean
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or not private.is_admin_access() then
    raise exception 'Verified admin access required';
  end if;
  if p_user_id is null or p_user_id = auth.uid() or p_suspended is null then
    raise exception 'Invalid account suspension request';
  end if;

  update public.profiles
  set is_suspended = p_suspended,
      updated_at = now()
  where id = p_user_id
    and account_type in ('user', 'seller');
  if not found then
    raise exception 'Customer or seller account was not found';
  end if;
end;
$$;
revoke all on function public.admin_set_account_suspended(uuid, boolean)
  from public, anon;
grant execute on function public.admin_set_account_suspended(uuid, boolean)
  to authenticated;

create or replace function private.is_valid_order_proof(
  p_user_id uuid,
  p_payment_id text,
  p_total numeric,
  p_proof text
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select p_user_id = (select auth.uid())
    and nullif(p_payment_id, '') is not null
    and p_proof is not null
    and exists (
      select 1
      from private.payment_proof_secrets secret
      where secret.name = 'orders'
        and encode(
          extensions.hmac(
            convert_to(
              p_user_id::text || '|' || p_payment_id || '|' ||
                round(p_total * 100)::bigint::text,
              'UTF8'
            ),
            convert_to(secret.secret, 'UTF8'),
            'sha256'
          ),
          'hex'
        ) = p_proof
    )
$$;
revoke all on function private.is_valid_order_proof(uuid, text, numeric, text)
  from public, anon, authenticated;

create or replace function public.place_order(
  p_items jsonb,
  p_contact_info jsonb,
  p_expected_total numeric,
  p_server_proof text,
  p_payment_id text default '',
  p_payment_method text default 'online'
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_order_id uuid;
  v_total numeric(12, 2);
begin
  if v_user_id is null
     or private.current_account_type() is null
     or private.current_account_type() not in ('user', 'seller') then
    raise exception 'Authenticated shopper account required';
  end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'At least one order item is required';
  end if;
  if exists (
    select 1
    from jsonb_array_elements(p_items) as item
    where coalesce(item ->> 'quantity', '') !~ '^[1-9][0-9]*$'
       or (
         coalesce(item ->> 'isDemo', 'false') <> 'true'
         and coalesce(item ->> 'productId', '') !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
       )
  ) then
    raise exception 'Invalid order item';
  end if;
  if exists (
    select 1
    from (
      select distinct (item ->> 'productId')::uuid as product_id
      from jsonb_array_elements(p_items) as item
      where coalesce(item ->> 'isDemo', 'false') <> 'true'
    ) requested
    left join public.products product on product.id = requested.product_id
    left join public.profiles seller on seller.id = product.seller_id
    where product.id is null
  ) then
    raise exception 'An order product is unavailable';
  end if;

  select sum(line_total)
  into v_total
  from (
    select
      sum(
        (case
          when product.new_price is not null and product.new_price < product.price
            then product.new_price
          else product.price
        end) * requested.quantity
      ) as line_total
    from (
      select (item ->> 'productId')::uuid as product_id,
             sum((item ->> 'quantity')::integer)::integer as quantity
      from jsonb_array_elements(p_items) as item
      where coalesce(item ->> 'isDemo', 'false') <> 'true'
      group by (item ->> 'productId')::uuid
    ) requested
    join public.products product on product.id = requested.product_id

    union all

    select sum(
      coalesce((item ->> 'price')::numeric, 0) *
      (item ->> 'quantity')::integer
    ) as line_total
    from jsonb_array_elements(p_items) as item
    where coalesce(item ->> 'isDemo', 'false') = 'true'
  ) totals;

  if p_expected_total is null or p_expected_total <> v_total then
    raise exception 'Product prices changed before order placement';
  end if;
  if not private.is_valid_order_proof(
    v_user_id, p_payment_id, v_total, p_server_proof
  ) then
    raise exception 'Invalid payment proof';
  end if;

  insert into public.orders (
    user_id, total, contact_info, payment_id, payment_method,
    tracking
  )
  values (
    v_user_id,
    v_total,
    coalesce(p_contact_info, '{}'::jsonb),
    coalesce(p_payment_id, ''),
    coalesce(p_payment_method, 'online'),
    'Project test order - fake processing; expected delivery in 3 days'
  )
  returning id into v_order_id;

  insert into public.order_items (
    order_id, seller_id, product_id, name, price, quantity, image_url
  )
  select
    v_order_id,
    product.seller_id,
    product.id,
    product.name,
    case
      when product.new_price is not null and product.new_price < product.price
        then product.new_price
      else product.price
    end,
    requested.quantity,
    coalesce(product.image_url, product.image, '')
  from (
    select (item ->> 'productId')::uuid as product_id,
           sum((item ->> 'quantity')::integer)::integer as quantity
    from jsonb_array_elements(p_items) as item
    where coalesce(item ->> 'isDemo', 'false') <> 'true'
    group by (item ->> 'productId')::uuid
  ) requested
  join public.products product on product.id = requested.product_id
  join public.profiles seller
    on seller.id = product.seller_id and seller.account_type = 'seller';

  insert into public.order_items (
    order_id, seller_id, product_id, name, price, quantity, image_url
  )
  select
    v_order_id,
    null,
    null,
    coalesce(item ->> 'name', 'Project test product'),
    coalesce((item ->> 'price')::numeric, 0),
    (item ->> 'quantity')::integer,
    coalesce(item ->> 'imageUrl', '')
  from jsonb_array_elements(p_items) as item
  where coalesce(item ->> 'isDemo', 'false') = 'true';

  delete from public.cart_items where user_id = v_user_id;
  return v_order_id;
end;
$$;
revoke all on function public.place_order(jsonb, jsonb, numeric, text, text, text)
  from public, anon;
grant execute on function public.place_order(jsonb, jsonb, numeric, text, text, text)
  to authenticated;

create or replace function public.add_cart_item(
  p_product_id uuid,
  p_quantity integer default 1
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
begin
  if v_user_id is null
     or private.current_account_type() is null
     or private.current_account_type() not in ('user', 'seller') then
    raise exception 'Authenticated shopper account required';
  end if;
  if p_quantity is null or p_quantity < 1 then
    raise exception 'Quantity must be a positive integer';
  end if;
  if not exists (
    select 1 from public.products
    where id = p_product_id
  ) then
    raise exception 'Product not found';
  end if;

  insert into public.cart_items as current_cart (user_id, product_id, quantity)
  values (v_user_id, p_product_id, p_quantity)
  on conflict (user_id, product_id) do update
  set quantity = current_cart.quantity + excluded.quantity,
      updated_at = now();
end;
$$;
revoke all on function public.add_cart_item(uuid, integer) from public, anon;
grant execute on function public.add_cart_item(uuid, integer) to authenticated;

grant usage on schema public to anon, authenticated;
revoke all on table
  public.profiles,
  public.seller_applications,
  public.products,
  public.cart_items,
  public.wishlist_items,
  public.orders,
  public.order_items
  from public, anon, authenticated;
grant select on public.profiles to anon, authenticated;
grant select on public.seller_applications to authenticated;
grant all on public.seller_applications to service_role;
grant update (name, image)
  on public.profiles to authenticated;
grant select on public.products to anon, authenticated;
revoke insert, update on public.products from authenticated;
grant insert (
  seller_id, name, slug, price, new_price, image_url, image, images,
  description, category, series, collection, in_stock, stock_quantity
) on public.products to authenticated;
grant update (
  name, slug, price, new_price, image_url, image, images,
  description, category, series, collection, in_stock, stock_quantity
) on public.products to authenticated;
grant delete on public.products to authenticated;
grant select, insert, update, delete on public.cart_items to authenticated;
grant select, insert, update, delete on public.wishlist_items to authenticated;
grant select on public.orders, public.order_items to authenticated;
revoke insert on public.orders, public.order_items
  from public, anon, authenticated;

alter table public.profiles enable row level security;
alter table public.seller_applications enable row level security;
alter table public.products enable row level security;
alter table public.cart_items enable row level security;
alter table public.wishlist_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

drop policy if exists "Users can read their own profile" on public.profiles;
create policy "Users can read their own profile"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()));
drop policy if exists "Seller storefronts are public" on public.profiles;
create policy "Seller storefronts are public"
  on public.profiles for select to anon, authenticated
  using (account_type = 'seller' and not is_suspended);
drop policy if exists "Verified admins can read all profiles" on public.profiles;
create policy "Verified admins can read all profiles"
  on public.profiles for select to authenticated
  using ((select private.is_admin_access()));
drop policy if exists "Users and verified admins can read seller applications" on public.seller_applications;
create policy "Users and verified admins can read seller applications"
  on public.seller_applications for select to authenticated
  using (
    user_id = (select auth.uid())
    or (select private.is_admin_access())
  );
drop policy if exists "Users can update their profile fields" on public.profiles;
create policy "Users can update their profile fields"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

do $$
begin
 if not exists (
   select 1
   from pg_publication_tables
   where pubname = 'supabase_realtime'
     and schemaname = 'public'
     and tablename = 'profiles'
 ) then
   alter publication supabase_realtime add table public.profiles;
 end if;
end
$$;

drop policy if exists "Products are publicly readable" on public.products;
create policy "Products are publicly readable"
  on public.products for select to anon, authenticated
  using (true);
drop policy if exists "Verified admins can read all products" on public.products;
create policy "Verified admins can read all products"
  on public.products for select to authenticated
  using ((select private.is_admin_access()));
drop policy if exists "Sellers and verified admins can create listings" on public.products;
create policy "Sellers and verified admins can create listings"
  on public.products for insert to authenticated
  with check (
    (seller_id = (select auth.uid())
      and (select private.current_account_type()) = 'seller')
    or (
      (select private.is_admin_access())
      and exists (
        select 1 from public.profiles seller
        where seller.id = seller_id and seller.account_type = 'seller'
      )
    )
  );
drop policy if exists "Sellers manage their own listings" on public.products;
create policy "Sellers manage their own listings"
  on public.products for update to authenticated
  using (
    (seller_id = (select auth.uid())
      and (select private.current_account_type()) = 'seller')
    or (select private.is_admin_access())
  )
  with check (
    (seller_id = (select auth.uid())
      and (select private.current_account_type()) = 'seller')
    or (
      (select private.is_admin_access())
      and exists (
        select 1 from public.profiles seller
        where seller.id = seller_id and seller.account_type = 'seller'
      )
    )
  );
drop policy if exists "Sellers and verified admins can delete listings" on public.products;
create policy "Sellers and verified admins can delete listings"
  on public.products for delete to authenticated
  using (
    (seller_id = (select auth.uid())
      and (select private.current_account_type()) = 'seller')
    or (select private.is_admin_access())
  );

drop policy if exists "Users manage their own cart" on public.cart_items;
create policy "Users manage their own cart"
  on public.cart_items for all to authenticated
  using (
    (select auth.uid()) = user_id
    and (select private.current_account_type()) in ('user', 'seller', 'admin')
  )
  with check (
    (select auth.uid()) = user_id
    and (select private.current_account_type()) in ('user', 'seller', 'admin')
  );

drop policy if exists "Users manage their own wishlist" on public.wishlist_items;
create policy "Users manage their own wishlist"
  on public.wishlist_items for all to authenticated
  using (
    (select auth.uid()) = user_id
    and (select private.current_account_type()) in ('user', 'seller')
  )
  with check (
    (select auth.uid()) = user_id
    and (select private.current_account_type()) in ('user', 'seller')
  );

drop policy if exists "Buyers and sellers can create their own orders" on public.orders;
create policy "Buyers and sellers can create their own orders"
  on public.orders for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and (select private.current_account_type()) in ('user', 'seller')
  );
drop policy if exists "Users sellers and verified admins can read relevant orders" on public.orders;
create policy "Users sellers and verified admins can read relevant orders"
  on public.orders for select to authenticated
  using (
    (
      user_id = (select auth.uid())
      and (select private.current_account_type()) in ('user', 'seller')
    )
    or (select private.is_admin_access())
    or (
      (select private.current_account_type()) = 'seller'
      and exists (
        select 1 from public.order_items item
        where item.order_id = orders.id
          and item.seller_id = (select auth.uid())
      )
    )
  );
drop policy if exists "Users sellers and verified admins can read relevant order items" on public.order_items;
create policy "Users sellers and verified admins can read relevant order items"
  on public.order_items for select to authenticated
  using (
    (
      (select private.is_order_owner(order_id))
      and (select private.current_account_type()) in ('user', 'seller')
    )
    or (
      seller_id = (select auth.uid())
      and (select private.current_account_type()) = 'seller'
    )
    or (select private.is_admin_access())
  );
drop policy if exists "Buyers can add their own order item snapshots" on public.order_items;
create policy "Buyers can add their own order item snapshots"
  on public.order_items for insert to authenticated
  with check (
    (select private.is_order_owner(order_id))
    and (select private.current_account_type()) in ('user', 'seller')
    and exists (
      select 1 from public.products product
      where product.id = product_id and product.seller_id = seller_id
    )
  );

-- Saved delivery addresses
create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  full_name text not null,
  phone_number text not null,
  address_line1 text not null,
  address_line2 text not null default '',
  city text not null,
  state text not null,
  pincode text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists addresses_user_created_at_idx
  on public.addresses (user_id, created_at desc);

-- Remove exact duplicate addresses while preserving the oldest row.
with ranked_addresses as (
  select
    id,
    row_number() over (
      partition by
        user_id,
        full_name,
        phone_number,
        address_line1,
        address_line2,
        city,
        state,
        pincode
      order by created_at asc, id asc
    ) as duplicate_number
  from public.addresses
)
delete from public.addresses address
using ranked_addresses ranked
where address.id = ranked.id
  and ranked.duplicate_number > 1;

create unique index if not exists addresses_unique_content_idx
  on public.addresses (
    user_id,
    full_name,
    phone_number,
    address_line1,
    address_line2,
    city,
    state,
    pincode
  );

alter table public.addresses enable row level security;

revoke all on table public.addresses
  from public, anon, authenticated;
grant select, insert, update, delete on public.addresses to authenticated;

drop policy if exists "Users manage their own addresses" on public.addresses;
create policy "Users manage their own addresses"
  on public.addresses for all to authenticated
  using (
    (select auth.uid()) = user_id
    and (select private.current_account_type()) in ('user', 'seller')
  )
  with check (
    (select auth.uid()) = user_id
    and (select private.current_account_type()) in ('user', 'seller')
  );

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'products-image',
  'products-image',
  true,
  5242880,
  array['image/jpeg','image/png','image/webp','image/gif','image/avif']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Sellers upload product images" on storage.objects;
create policy "Sellers upload product images"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'products-image'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Sellers update product images" on storage.objects;
create policy "Sellers update product images"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'products-image'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'products-image'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Sellers delete product images" on storage.objects;
create policy "Sellers delete product images"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'products-image'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- Keep existing secrets; insert none so credentials remain server-side.
-- The server-only app helper configures this private row automatically.
create or replace function public.configure_order_proof_secret(p_secret text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_secret is null or length(p_secret) < 16 then
    raise exception 'A valid order proof secret is required';
  end if;

  insert into private.payment_proof_secrets (name, secret)
  values ('orders', p_secret)
  on conflict (name) do update
  set secret = excluded.secret;
end;
$$;
revoke all on function public.configure_order_proof_secret(text)
  from public, anon, authenticated;
grant execute on function public.configure_order_proof_secret(text)
  to service_role;

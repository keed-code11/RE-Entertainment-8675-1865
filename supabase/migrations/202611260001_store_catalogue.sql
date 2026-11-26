begin;

create table if not exists public.store_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
create table if not exists public.store_catalogue_overrides (
  product_id integer primary key check (product_id > 0),
  name text not null check (length(name) between 1 and 140),
  price_cents integer not null check (price_cents between 1 and 100000000),
  variants jsonb not null check (jsonb_typeof(variants) = 'array'),
  updated_at timestamptz not null default now()
);
create table if not exists public.store_audit (
  id bigint generated always as identity primary key,
  actor uuid references auth.users(id) on delete set null,
  product_id integer not null,
  previous_values jsonb,
  new_values jsonb not null,
  created_at timestamptz not null default now()
);

alter table public.store_admins enable row level security;
alter table public.store_catalogue_overrides enable row level security;
alter table public.store_audit enable row level security;
revoke all on public.store_admins, public.store_catalogue_overrides, public.store_audit from public, anon, authenticated;
grant select on public.store_admins, public.store_catalogue_overrides to service_role;
grant select, insert, update on public.store_catalogue_overrides to service_role;
grant insert on public.store_audit to service_role;
grant usage on sequence public.store_audit_id_seq to service_role;

create or replace function public.store_update_product(p_product_id integer, p_name text, p_price_cents integer, p_variants jsonb, p_actor uuid)
returns void language plpgsql security invoker set search_path = '' as $$
declare old_values jsonb;
begin
  if not exists (select 1 from public.store_admins where user_id = p_actor) then
    raise exception 'Invalid store admin';
  end if;
  perform pg_catalog.pg_advisory_xact_lock(481769, p_product_id);
  select to_jsonb(c) into old_values from public.store_catalogue_overrides c where product_id = p_product_id;
  insert into public.store_catalogue_overrides (product_id,name,price_cents,variants)
    values (p_product_id,p_name,p_price_cents,p_variants)
    on conflict (product_id) do update set name=excluded.name, price_cents=excluded.price_cents, variants=excluded.variants, updated_at=now();
  insert into public.store_audit(actor,product_id,previous_values,new_values)
    values(p_actor,p_product_id,old_values,jsonb_build_object('name',p_name,'price_cents',p_price_cents,'variants',p_variants));
end;
$$;
revoke all on function public.store_update_product(integer,text,integer,jsonb,uuid) from public, anon, authenticated;
grant execute on function public.store_update_product(integer,text,integer,jsonb,uuid) to service_role;

commit;

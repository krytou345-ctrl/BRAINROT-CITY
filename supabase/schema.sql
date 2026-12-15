create table if not exists public.players (
  telegram_id text primary key,
  balance bigint not null default 5000,
  created_at timestamptz not null default now()
);

create table if not exists public.pending_stars_payments (
  id uuid primary key default gen_random_uuid(),
  telegram_id text not null references public.players(telegram_id),
  stars integer not null check (stars > 0),
  bg_amount bigint not null check (bg_amount > 0),
  created_at timestamptz not null default now(),
  credited_at timestamptz
);

create table if not exists public.stars_payments (
  id uuid primary key default gen_random_uuid(),
  pending_payment_id uuid not null unique references public.pending_stars_payments(id),
  telegram_id text not null,
  stars integer not null,
  bg_amount bigint not null,
  telegram_payment_charge_id text not null unique,
  created_at timestamptz not null default now()
);

alter table public.players enable row level security;
alter table public.pending_stars_payments enable row level security;
alter table public.stars_payments enable row level security;

create or replace function public.credit_stars_payment(
  p_payment_id uuid,
  p_telegram_payment_charge_id text,
  p_total_amount integer,
  p_currency text
) returns void
language plpgsql
security definer
set search_path = public
as $$
declare p public.pending_stars_payments%rowtype;
begin
  if p_currency <> 'XTR' then raise exception 'Invalid currency'; end if;
  select * into p from public.pending_stars_payments
    where id = p_payment_id for update;
  if not found then raise exception 'Payment not found'; end if;
  if p.stars <> p_total_amount then raise exception 'Payment amount mismatch'; end if;
  if p.credited_at is not null then return; end if;

  insert into public.stars_payments
    (pending_payment_id, telegram_id, stars, bg_amount, telegram_payment_charge_id)
  values
    (p.id, p.telegram_id, p.stars, p.bg_amount, p_telegram_payment_charge_id)
  on conflict do nothing;

  update public.players set balance = balance + p.bg_amount
    where telegram_id = p.telegram_id;
  update public.pending_stars_payments set credited_at = now() where id = p.id;
end;
$$;

revoke all on function public.credit_stars_payment(uuid,text,integer,text) from public;
grant execute on function public.credit_stars_payment(uuid,text,integer,text) to service_role;

-- ASCEND Refer & Earn. Paste all of this into Supabase > SQL Editor > Run.
create table if not exists public.referral_codes (
  uid text primary key,
  code text unique not null
);
create table if not exists public.referrals (
  invitee text primary key,          -- each account can use only one code
  inviter text not null,
  created_at timestamptz not null default now(),
  inviter_paid boolean not null default false,
  invitee_paid boolean not null default false
);
-- No policies on purpose: the app can only use the three functions below.
alter table public.referral_codes enable row level security;
alter table public.referrals enable row level security;

create or replace function public.refer_status() returns json
language plpgsql security definer set search_path = public as $$
declare me text := auth.jwt() ->> 'sub'; mine text;
begin
  if me is null then raise exception 'Sign in first'; end if;
  loop
    select code into mine from referral_codes where uid = me;
    exit when mine is not null;
    insert into referral_codes (uid, code)
      values (me, upper(substr(md5(gen_random_uuid()::text), 1, 6)))
      on conflict do nothing;
  end loop;
  return json_build_object(
    'code', mine,
    'friends', (select count(*) from referrals where inviter = me),
    'used', exists (select 1 from referrals where invitee = me));
end $$;

create or replace function public.refer_redeem(p_code text) returns void
language plpgsql security definer set search_path = public as $$
declare me text := auth.jwt() ->> 'sub'; boss text;
begin
  if me is null then raise exception 'Sign in first'; end if;
  select uid into boss from referral_codes where code = upper(trim(p_code));
  if boss is null then raise exception 'That code does not exist'; end if;
  if boss = me then raise exception 'You cannot use your own code'; end if;
  if exists (select 1 from referrals where invitee = boss and inviter = me) then
    raise exception 'You invited this player, so you cannot use their code'; end if;
  if (select count(*) from referrals where inviter = boss) >= 20 then
    raise exception 'This code is full'; end if;
  insert into referrals (invitee, inviter) values (me, boss) on conflict do nothing;
  if not found then raise exception 'You already used a code'; end if;
end $$;

-- Gives each reward once. Change 100 and 50 here to change the prizes.
create or replace function public.refer_claim() returns integer
language plpgsql security definer set search_path = public as $$
declare me text := auth.jwt() ->> 'sub'; a integer; b integer;
begin
  if me is null then raise exception 'Sign in first'; end if;
  update referrals set inviter_paid = true where inviter = me and not inviter_paid;
  get diagnostics a = row_count;
  update referrals set invitee_paid = true where invitee = me and not invitee_paid;
  get diagnostics b = row_count;
  return a * 100 + b * 50;
end $$;

grant execute on function public.refer_status(), public.refer_redeem(text), public.refer_claim() to anon, authenticated;

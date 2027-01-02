-- ASCEND: privacy policy, terms and account deletion. Run in Supabase SQL Editor.
-- keeps your own is_owner() if you already have one
do $do$ begin
  if to_regprocedure('public.is_owner()') is null then
    create function public.is_owner() returns boolean language sql stable as $$
      select coalesce(auth.jwt() ->> 'email', '') = 'yashkiller00@gmail.com'
         and coalesce((auth.jwt() ->> 'email_verified')::boolean, false)
    $$;
  end if;
end $do$;

create table if not exists public.legal_docs (
  id text primary key check (id in ('privacy', 'terms')),
  body text not null,
  updated_at timestamptz not null default now()
);
alter table public.legal_docs enable row level security;
drop policy if exists "anyone reads legal" on public.legal_docs;
create policy "anyone reads legal" on public.legal_docs for select using (true);
drop policy if exists "owner writes legal" on public.legal_docs;
create policy "owner writes legal" on public.legal_docs for all using (public.is_owner()) with check (public.is_owner());
grant select, insert, update on public.legal_docs to anon, authenticated;

create table if not exists public.account_deletions (
  uid text primary key,
  email text,
  requested_at timestamptz not null default now(),
  done_at timestamptz
);
alter table public.account_deletions enable row level security;  -- functions only

-- p_action: 'status', 'ask' or 'cancel'. Returns true while a request is open.
create or replace function public.delete_request(p_action text) returns boolean
language plpgsql security definer set search_path = public as $$
declare me text := auth.jwt() ->> 'sub';
begin
  if me is null then raise exception 'Sign in first'; end if;
  if p_action = 'ask' then
    insert into account_deletions (uid, email) values (me, auth.jwt() ->> 'email')
      on conflict (uid) do update set requested_at = now(), done_at = null;
  elsif p_action = 'cancel' then
    delete from account_deletions where uid = me and done_at is null;
  end if;
  return exists (select 1 from account_deletions where uid = me and done_at is null);
end $$;

create or replace function public.owner_deletions() returns json
language plpgsql security definer set search_path = public as $$
begin
  if not is_owner() then raise exception 'Owner only'; end if;
  return coalesce((select json_agg(x order by x.requested_at) from
    (select uid, email, requested_at from account_deletions where done_at is null) x), '[]'::json);
end $$;

-- removes the game data this file knows about, only for someone who asked
create or replace function public.owner_delete_data(p_uid text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_owner() then raise exception 'Owner only'; end if;
  if not exists (select 1 from account_deletions where uid = p_uid and done_at is null) then
    raise exception 'No open request for this player'; end if;
  if to_regclass('public.arena') is not null then delete from arena where uid::text = p_uid; end if;
  if to_regclass('public.duels') is not null then delete from duels where a = p_uid or b = p_uid; end if;
  if to_regclass('public.referrals') is not null then delete from referrals where invitee = p_uid or inviter = p_uid; end if;
  if to_regclass('public.referral_codes') is not null then delete from referral_codes where uid = p_uid; end if;
  update account_deletions set done_at = now() where uid = p_uid;
end $$;

grant execute on function public.delete_request(text), public.owner_deletions(), public.owner_delete_data(text) to anon, authenticated;

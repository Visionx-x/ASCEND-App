-- ASCEND Friend Duel. Run supabase-referral.sql first (duels use the same friend codes).
create table if not exists public.duels (
  id uuid primary key default gen_random_uuid(),
  a text not null, b text not null,             -- a challenged b
  a_name text not null, b_name text,
  a_skin text, b_skin text,
  a_xp integer not null default 0, b_xp integer not null default 0,
  a_seen date, b_seen date,                     -- last day each score arrived
  status text not null default 'pending',       -- pending, active, declined
  start_day date,
  created_at timestamptz not null default now()
);
alter table public.duels enable row level security;  -- only the functions below can use it

create or replace function public.duel_today() returns date
language sql stable as $$ select (now() at time zone 'Asia/Kolkata')::date $$;

create or replace function public.duel_challenge(p_code text, p_name text, p_skin text) returns void
language plpgsql security definer set search_path = public as $$
declare me text := auth.jwt() ->> 'sub'; other text;
begin
  if me is null then raise exception 'Sign in first'; end if;
  select uid into other from referral_codes where code = upper(trim(p_code));
  if other is null then raise exception 'That code does not exist'; end if;
  if other = me then raise exception 'You cannot duel yourself'; end if;
  if exists (select 1 from duels where ((a = me and b = other) or (a = other and b = me))
             and (status = 'pending' or (status = 'active' and duel_today() <= start_day + 6))) then
    raise exception 'You already have a duel with this friend'; end if;
  if (select count(*) from duels where a = me and status = 'pending') >= 5 then
    raise exception 'You have 5 challenges waiting already'; end if;
  insert into duels (a, b, a_name, a_skin) values (me, other, left(coalesce(p_name, 'Warrior'), 24), p_skin);
end $$;

-- the friend accepts or declines; the challenger can also cancel
create or replace function public.duel_answer(p_id uuid, p_yes boolean, p_name text, p_skin text) returns void
language plpgsql security definer set search_path = public as $$
declare me text := auth.jwt() ->> 'sub';
begin
  if me is null then raise exception 'Sign in first'; end if;
  if p_yes then
    update duels set status = 'active', start_day = duel_today(), b_name = left(coalesce(p_name, 'Warrior'), 24), b_skin = p_skin
      where id = p_id and b = me and status = 'pending';
  else
    update duels set status = 'declined' where id = p_id and (a = me or b = me) and status = 'pending';
  end if;
  if not found then raise exception 'That challenge is no longer open'; end if;
end $$;

-- max 1000 XP a day; scores lock 2 days after the duel ends
create or replace function public.duel_score(p_id uuid, p_xp integer) returns void
language plpgsql security definer set search_path = public as $$
declare me text := auth.jwt() ->> 'sub';
begin
  if me is null then raise exception 'Sign in first'; end if;
  update duels set
    a_xp = case when a = me then greatest(0, least(p_xp, 1000 * least(7, duel_today() - start_day + 1))) else a_xp end,
    b_xp = case when b = me then greatest(0, least(p_xp, 1000 * least(7, duel_today() - start_day + 1))) else b_xp end,
    a_seen = case when a = me then duel_today() else a_seen end,
    b_seen = case when b = me then duel_today() else b_seen end
  where id = p_id and (a = me or b = me) and status = 'active' and duel_today() <= start_day + 8;
end $$;

create or replace function public.duel_list() returns json
language plpgsql security definer set search_path = public as $$
declare me text := auth.jwt() ->> 'sub';
begin
  if me is null then raise exception 'Sign in first'; end if;
  return coalesce((select json_agg(x order by x.created_at desc) from (
    select id, status, created_at, start_day,
      (b = me and status = 'pending') as to_answer,
      case when a = me then b_name else a_name end as rival,
      case when a = me then b_skin else a_skin end as rival_skin,
      case when a = me then a_xp else b_xp end as my_xp,
      case when a = me then b_xp else a_xp end as rival_xp,
      greatest(0, start_day + 7 - duel_today()) as days_left,
      (status = 'active' and duel_today() > start_day + 6) as over,
      (status = 'active' and (duel_today() > start_day + 8 or (a_seen > start_day + 6 and b_seen > start_day + 6))) as final
    from duels
    where (a = me or b = me) and status <> 'declined' and created_at > now() - interval '30 days'
  ) x), '[]'::json);
end $$;

grant execute on function public.duel_challenge(text, text, text), public.duel_answer(uuid, boolean, text, text),
  public.duel_score(uuid, integer), public.duel_list() to anon, authenticated;

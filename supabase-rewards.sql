-- ASCEND duel coins. Run once in Supabase SQL Editor (after supabase-duel.sql).
alter table public.duels add column if not exists a_coins integer;  -- empty = not paid yet
alter table public.duels add column if not exists b_coins integer;

create or replace function public.duel_claim() returns integer
language plpgsql security definer set search_path = public as $$
declare me text := auth.jwt() ->> 'sub'; d record; prize integer; total integer := 0; wins integer;
begin
  if me is null then raise exception 'Sign in first'; end if;
  perform pg_advisory_xact_lock(hashtext(me));
  for d in select * from duels where (a = me or b = me) and status = 'active'
      and (duel_today() > start_day + 8 or (a_seen > start_day + 6 and b_seen > start_day + 6))
      and (case when a = me then a_coins else b_coins end) is null
    order by start_day for update
  loop
    prize := 0;
    -- coins only for real fights: both players earned 300 XP or more
    if least(d.a_xp, d.b_xp) >= 300 and d.a_xp <> d.b_xp then
      if (d.a = me) = (d.a_xp > d.b_xp) then
        select count(*) into wins from duels
          where ((a = me and a_coins > 0) or (b = me and b_coins > 0)) and start_day > d.start_day - 7;
        if wins < 3 then prize := 50; end if;
      else
        prize := -10;
      end if;
    end if;
    if d.a = me then update duels set a_coins = prize where id = d.id;
    else update duels set b_coins = prize where id = d.id; end if;
    total := total + prize;
  end loop;
  return total;
end $$;

-- a paid duel can no longer change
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
  where id = p_id and (a = me or b = me) and status = 'active' and duel_today() <= start_day + 8
    and a_coins is null and b_coins is null;
end $$;

create or replace function public.duel_list() returns json
language plpgsql security definer set search_path = public as $$
declare me text := auth.jwt() ->> 'sub';
begin
  if me is null then raise exception 'Sign in first'; end if;
  return coalesce((select json_agg(x order by x.created_at desc) from (
    select id, status, created_at, start_day,
      (a = me) as mine,
      (b = me and status = 'pending') as to_answer,
      case when a = me then b_name else a_name end as rival,
      case when a = me then b_skin else a_skin end as rival_skin,
      case when a = me then a_xp else b_xp end as my_xp,
      case when a = me then b_xp else a_xp end as rival_xp,
      case when a = me then a_coins else b_coins end as my_coins,
      greatest(0, start_day + 7 - duel_today()) as days_left,
      (status = 'active' and duel_today() > start_day + 6) as over,
      (status = 'active' and (duel_today() > start_day + 8 or (a_seen > start_day + 6 and b_seen > start_day + 6))) as final
    from duels
    where (a = me or b = me) and status <> 'declined' and created_at > now() - interval '30 days'
  ) x), '[]'::json);
end $$;

grant execute on function public.duel_claim(), public.duel_score(uuid, integer), public.duel_list() to anon, authenticated;

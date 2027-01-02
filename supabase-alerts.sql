-- ASCEND: pop-ups need to know who sent each duel. Run once in Supabase SQL Editor.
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
      greatest(0, start_day + 7 - duel_today()) as days_left,
      (status = 'active' and duel_today() > start_day + 6) as over,
      (status = 'active' and (duel_today() > start_day + 8 or (a_seen > start_day + 6 and b_seen > start_day + 6))) as final
    from duels
    where (a = me or b = me) and status <> 'declined' and created_at > now() - interval '30 days'
  ) x), '[]'::json);
end $$;

grant execute on function public.duel_list() to anon, authenticated;

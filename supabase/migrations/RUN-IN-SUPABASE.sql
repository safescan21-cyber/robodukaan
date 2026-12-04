-- PCBDukaan update 031: real visitors from before the counter started (4 Dec 2026) are added to the
-- public counter as a starting number, with where the number came from. Admin → Visitors can change it.
-- First value: 167 clicks from Google Search, 5 Nov – 3 Dec 2026 (Search Console screenshot from the owner).
-- Safe to run more than once: only sets the starting number if none has been saved yet.

insert into public.site_content (key, value)
values ('visitor_counter', jsonb_build_object('show', true, 'baseline', 167, 'baseline_note', 'Google Search visits, 5 Nov – 3 Dec 2026 (Search Console)'))
on conflict (key) do update
  set value = public.site_content.value || jsonb_build_object('baseline', 167, 'baseline_note', 'Google Search visits, 5 Nov – 3 Dec 2026 (Search Console)')
  where not (public.site_content.value ? 'baseline');

create or replace function public.public_visit_stats()
returns jsonb language sql stable security definer set search_path = public as $$
  with c as (select value from public.site_content where key = 'visitor_counter')
  select jsonb_build_object(
    'show', coalesce((select (value->>'show')::boolean from c), true),
    'counted', coalesce((select sum(visitors) from public.visit_days), 0),
    'baseline', greatest(coalesce((select (value->>'baseline')::bigint from c), 0), 0),
    'baseline_note', (select value->>'baseline_note' from c),
    'total', coalesce((select sum(visitors) from public.visit_days), 0) + greatest(coalesce((select (value->>'baseline')::bigint from c), 0), 0),
    'today', coalesce((select visitors from public.visit_days where day = (now() at time zone 'Asia/Kolkata')::date), 0),
    'online', (select count(*) from public.site_presence where last_seen > now() - interval '3 minutes'),
    'since', (select min(day) from public.visit_days)
  );
$$;
revoke all on function public.public_visit_stats() from public;
grant execute on function public.public_visit_stats() to anon, authenticated;

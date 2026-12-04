-- PCBDukaan update 030: public visitor counter ("12,345 visitors so far · 7 online now").
-- Counts each new browser-tab session once (same sessions as Admin → Visitors; admins and bots are not
-- counted). Starts at 0 when this update runs – no made-up numbers. Safe to run more than once.

create table if not exists public.visit_days (
  day      date primary key,
  visitors integer not null default 0
);
alter table public.visit_days enable row level security;
drop policy if exists "visit_days: admin read" on public.visit_days;
create policy "visit_days: admin read" on public.visit_days for select using (public.is_admin());

-- Same as update 020, plus: a brand-new session adds 1 to today's count.
create or replace function public.track_visit(p_session uuid, p_path text)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_path text := left(coalesce(p_path, ''), 200);
  v_slug text;
  v_product uuid;
  v_new boolean;
begin
  if p_session is null or v_path !~ '^/' then return; end if;
  if public.is_admin() then return; end if;                         -- don't count the shop's own admins
  if v_path ~ '^/([a-z]{2}/)?(admin|vendor)(/|$)' then return; end if;
  -- Flood protection: ignore new sessions when far more than a normal shop's traffic is arriving.
  if not exists (select 1 from public.site_presence where session_id = p_session)
     and (select count(*) from public.site_presence where first_seen > now() - interval '5 minutes') > 3000 then
    return;
  end if;
  v_slug := substring(v_path from '^/(?:[a-z]{2}/)?products/([a-z0-9-]+)/?$');
  if v_slug is not null then
    select id into v_product from public.products where slug = v_slug and is_active;
  end if;
  insert into public.site_presence (session_id, user_id, path, product_id)
  values (p_session, auth.uid(), v_path, v_product)
  on conflict (session_id) do update
    set last_seen = now(), path = excluded.path, product_id = excluded.product_id,
        user_id = coalesce(excluded.user_id, site_presence.user_id)
  returning (xmax = 0) into v_new;                                   -- true only for a brand-new session
  if v_new then
    insert into public.visit_days (day, visitors) values ((now() at time zone 'Asia/Kolkata')::date, 1)
    on conflict (day) do update set visitors = visit_days.visitors + 1;
  end if;
  -- One view per product per session per 30 minutes.
  if v_product is not null and not exists (
    select 1 from public.product_views
    where session_id = p_session and product_id = v_product and viewed_at > now() - interval '30 minutes') then
    insert into public.product_views (product_id, user_id, session_id) values (v_product, auth.uid(), p_session);
  end if;
  -- Housekeeping now and then.
  if random() < 0.01 then
    delete from public.site_presence where last_seen < now() - interval '2 days';
    delete from public.product_views where viewed_at < now() - interval '180 days';
  end if;
end;
$$;
revoke all on function public.track_visit(uuid, text) from public;
grant execute on function public.track_visit(uuid, text) to anon, authenticated;

-- Numbers for the public counter. Nothing personal: totals only. show=false when the admin switched it off.
create or replace function public.public_visit_stats()
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'show', coalesce((select (value->>'show')::boolean from public.site_content where key = 'visitor_counter'), true),
    'total', coalesce((select sum(visitors) from public.visit_days), 0),
    'today', coalesce((select visitors from public.visit_days where day = (now() at time zone 'Asia/Kolkata')::date), 0),
    'online', (select count(*) from public.site_presence where last_seen > now() - interval '3 minutes'),
    'since', (select min(day) from public.visit_days)
  );
$$;
revoke all on function public.public_visit_stats() from public;
grant execute on function public.public_visit_stats() to anon, authenticated;

-- PCBDukaan update 036: visitor analytics for Admin → Visitors.
-- For every visit (browser-tab session): where from (country / state / city, worked out from the IP address,
-- which is NOT stored), how they found the shop (Google, WhatsApp, direct… and campaign tags), device,
-- browser, landing page, every page they opened, and time on the site. Admins and bots are not counted
-- (only sessions that track_visit already accepted are logged). Pages are kept 180 days, visits 400 days.
-- Safe to run more than once.

create table if not exists public.visit_sessions (
  session_id    uuid primary key,
  first_seen    timestamptz not null default now(),
  last_seen     timestamptz not null default now(),
  user_id       uuid references auth.users(id) on delete set null,
  country_code  text,
  country       text,
  region        text,
  city          text,
  device        text,
  browser       text,
  os            text,
  source        text,
  referrer_host text,
  utm_source    text,
  utm_medium    text,
  utm_campaign  text,
  landing_path  text,
  pages         integer not null default 0
);
create index if not exists visit_sessions_first_seen_idx on public.visit_sessions(first_seen desc);
alter table public.visit_sessions enable row level security;
drop policy if exists "visit_sessions: admin read" on public.visit_sessions;
create policy "visit_sessions: admin read" on public.visit_sessions for select using (public.is_admin());

create table if not exists public.page_views (
  id         bigint generated always as identity primary key,
  session_id uuid not null references public.visit_sessions(session_id) on delete cascade,
  path       text not null,
  viewed_at  timestamptz not null default now()
);
create index if not exists page_views_viewed_at_idx on public.page_views(viewed_at desc);
create index if not exists page_views_session_idx on public.page_views(session_id, id desc);
alter table public.page_views enable row level security;
drop policy if exists "page_views: admin read" on public.page_views;
create policy "page_views: admin read" on public.page_views for select using (public.is_admin());

-- Called by the website's server (/api/visit) when a visitor opens a page. p_info: location, device,
-- source… worked out on the server. Text is cut to sane lengths; unknown keys are ignored.
create or replace function public.log_visit(p_session uuid, p_path text, p_info jsonb)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_path text := left(coalesce(p_path, ''), 200);
  v_user uuid;
  v_last text;
  t text;
begin
  if p_session is null or v_path !~ '^/' then return; end if;
  if v_path ~ '^/([a-z]{2}/)?(admin|vendor)(/|$)' then return; end if;
  -- Only sessions the site already counts (track_visit skips admins, and is flood-protected).
  select user_id into v_user from public.site_presence where session_id = p_session;
  if not found then return; end if;

  insert into public.visit_sessions (session_id, user_id, country_code, country, region, city, device, browser, os,
                                     source, referrer_host, utm_source, utm_medium, utm_campaign, landing_path)
  values (p_session, v_user,
          upper(left(nullif(p_info->>'country_code', ''), 2)), left(nullif(p_info->>'country', ''), 60),
          left(nullif(p_info->>'region', ''), 80), left(nullif(p_info->>'city', ''), 80),
          left(nullif(p_info->>'device', ''), 20), left(nullif(p_info->>'browser', ''), 30), left(nullif(p_info->>'os', ''), 30),
          left(nullif(p_info->>'source', ''), 60), left(nullif(p_info->>'referrer_host', ''), 120),
          left(nullif(p_info->>'utm_source', ''), 80), left(nullif(p_info->>'utm_medium', ''), 80), left(nullif(p_info->>'utm_campaign', ''), 120),
          v_path)
  on conflict (session_id) do update
    set last_seen = now(), user_id = coalesce(visit_sessions.user_id, excluded.user_id);

  -- A new page view only when the page changed (the site also pings the same page every minute).
  select path into v_last from public.page_views where session_id = p_session order by id desc limit 1;
  if v_last is distinct from v_path then
    if (select pages from public.visit_sessions where session_id = p_session) < 500 then
      insert into public.page_views (session_id, path) values (p_session, v_path);
      update public.visit_sessions set pages = pages + 1 where session_id = p_session;
    end if;
  end if;

  if random() < 0.005 then
    delete from public.page_views where viewed_at < now() - interval '180 days';
    delete from public.visit_sessions where first_seen < now() - interval '400 days';
  end if;
end;
$$;
revoke all on function public.log_visit(uuid, text, jsonb) from public;
grant execute on function public.log_visit(uuid, text, jsonb) to anon, authenticated;

-- Same as update 030, plus: keeps the visit's "last seen" fresh (for time on site).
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
  update public.visit_sessions set last_seen = now(), user_id = coalesce(user_id, auth.uid())
   where session_id = p_session;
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

-- Admin → Visitors → Analytics, for the last p_days days (1 = today, India time).
create or replace function public.admin_visitor_analytics(p_days int default 7)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v_days int := greatest(1, least(coalesce(p_days, 7), 365));
  v_from timestamptz := (date_trunc('day', now() at time zone 'Asia/Kolkata') - make_interval(days => v_days - 1)) at time zone 'Asia/Kolkata';
begin
  if not public.is_admin() then raise exception 'Admins only'; end if;
  return (
    with s as (select * from public.visit_sessions where first_seen >= v_from),
         pv as (select v.* from public.page_views v where v.viewed_at >= v_from)
    select jsonb_build_object(
      'from', v_from,
      'totals', (select jsonb_build_object(
          'visitors', count(*),
          'page_views', (select count(*) from pv),
          'logged_in', count(*) filter (where user_id is not null),
          'avg_pages', round(coalesce(avg(nullif(pages, 0)), 0), 1),
          'avg_seconds', round(coalesce(avg(extract(epoch from last_seen - first_seen)), 0)),
          'bounce_pct', round(100.0 * count(*) filter (where pages <= 1) / greatest(count(*), 1)),
          'countries', count(distinct country_code),
          'cities', count(distinct coalesce(city, '') || coalesce(region, '')) filter (where city is not null)) from s),
      'daily', (select coalesce(jsonb_agg(jsonb_build_object('day', d::date, 'visitors',
                  (select count(*) from s where (s.first_seen at time zone 'Asia/Kolkata')::date = d::date),
                  'page_views', (select count(*) from pv where (pv.viewed_at at time zone 'Asia/Kolkata')::date = d::date)) order by d), '[]')
                from generate_series((v_from at time zone 'Asia/Kolkata')::date, (now() at time zone 'Asia/Kolkata')::date, interval '1 day') d),
      'countries', (select coalesce(jsonb_agg(jsonb_build_object('code', country_code, 'name', country, 'n', n) order by n desc), '[]') from (
          select country_code, max(country) country, count(*) n from s group by country_code order by n desc limit 25) t),
      'regions', (select coalesce(jsonb_agg(jsonb_build_object('name', region, 'country', country_code, 'n', n) order by n desc), '[]') from (
          select region, country_code, count(*) n from s where region is not null group by region, country_code order by n desc limit 25) t),
      'cities', (select coalesce(jsonb_agg(jsonb_build_object('name', city, 'region', region, 'country', country_code, 'n', n) order by n desc), '[]') from (
          select city, region, country_code, count(*) n from s where city is not null group by city, region, country_code order by n desc limit 30) t),
      'sources', (select coalesce(jsonb_agg(jsonb_build_object('name', coalesce(source, 'Unknown'), 'n', n) order by n desc), '[]') from (
          select source, count(*) n from s group by source order by n desc limit 20) t),
      'referrers', (select coalesce(jsonb_agg(jsonb_build_object('name', referrer_host, 'n', n) order by n desc), '[]') from (
          select referrer_host, count(*) n from s where referrer_host is not null group by referrer_host order by n desc limit 20) t),
      'campaigns', (select coalesce(jsonb_agg(jsonb_build_object('name', concat_ws(' / ', utm_source, utm_medium, utm_campaign), 'n', n) order by n desc), '[]') from (
          select utm_source, utm_medium, utm_campaign, count(*) n from s where coalesce(utm_source, utm_medium, utm_campaign) is not null
          group by utm_source, utm_medium, utm_campaign order by n desc limit 20) t),
      'devices', (select coalesce(jsonb_agg(jsonb_build_object('name', coalesce(device, 'Unknown'), 'n', n) order by n desc), '[]') from (
          select device, count(*) n from s group by device) t),
      'browsers', (select coalesce(jsonb_agg(jsonb_build_object('name', coalesce(browser, 'Unknown'), 'n', n) order by n desc), '[]') from (
          select browser, count(*) n from s group by browser order by n desc limit 10) t),
      'os', (select coalesce(jsonb_agg(jsonb_build_object('name', coalesce(os, 'Unknown'), 'n', n) order by n desc), '[]') from (
          select os, count(*) n from s group by os order by n desc limit 10) t),
      'pages', (select coalesce(jsonb_agg(jsonb_build_object('path', path, 'views', n, 'visitors', u) order by n desc), '[]') from (
          select path, count(*) n, count(distinct session_id) u from pv group by path order by n desc limit 30) t),
      'landing', (select coalesce(jsonb_agg(jsonb_build_object('path', landing_path, 'n', n) order by n desc), '[]') from (
          select landing_path, count(*) n from s where landing_path is not null group by landing_path order by n desc limit 20) t),
      'hours', (select coalesce(jsonb_agg(jsonb_build_object('hour', h, 'n', (select count(*) from s where extract(hour from s.first_seen at time zone 'Asia/Kolkata') = h)) order by h), '[]')
                from generate_series(0, 23) h),
      'online', (select coalesce(jsonb_agg(x order by x->>'last_seen' desc), '[]') from (
          select jsonb_build_object('city', v.city, 'region', v.region, 'country', v.country_code, 'source', v.source,
                 'device', v.device, 'path', p.path, 'pages', v.pages, 'since', v.first_seen, 'last_seen', p.last_seen,
                 'name', pr.full_name) x
          from public.site_presence p
          left join public.visit_sessions v on v.session_id = p.session_id
          left join public.profiles pr on pr.id = p.user_id
          where p.last_seen > now() - interval '3 minutes' limit 100) t),
      'recent', (select coalesce(jsonb_agg(x order by x->>'first_seen' desc), '[]') from (
          select jsonb_build_object('id', s.session_id, 'first_seen', s.first_seen, 'last_seen', s.last_seen,
                 'city', s.city, 'region', s.region, 'country', s.country_code, 'country_name', s.country,
                 'source', s.source, 'referrer', s.referrer_host, 'campaign', concat_ws(' / ', s.utm_source, s.utm_medium, s.utm_campaign),
                 'device', s.device, 'browser', s.browser, 'os', s.os, 'landing', s.landing_path, 'pages', s.pages,
                 'name', pr.full_name, 'email', pr.email,
                 'path', (select coalesce(jsonb_agg(jsonb_build_object('p', q.path, 't', q.viewed_at) order by q.id), '[]')
                          from (select id, path, viewed_at from public.page_views where session_id = s.session_id order by id limit 40) q)) x
          from s left join public.profiles pr on pr.id = s.user_id
          order by s.first_seen desc limit 150) t)
    )
  );
end;
$$;
revoke all on function public.admin_visitor_analytics(int) from public;
grant execute on function public.admin_visitor_analytics(int) to authenticated;

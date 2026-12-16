-- PCBDukaan update 037: person or bot?
-- 1. Visitors who run the website (browsers): "human" = they scrolled, tapped, clicked or typed – a real
--    person. Visits with no interaction at all may be bots or people who left at once.
-- 2. Bots and crawlers (Google, Bing, AI bots, SEO tools, link previews, scripts) that don't run the
--    website's code: counted from the web server log by deploy/bot-log-import.sh into bot_hits (per day and
--    bot; no IP addresses). Kept 400 days. Safe to run more than once.

alter table public.visit_sessions add column if not exists human boolean;

create table if not exists public.bot_hits (
  day        date not null,
  bot        text not null,
  category   text not null default 'Other bot',
  hits       integer not null default 0,
  pages      integer not null default 0,
  blocked    integer not null default 0,
  last_seen  timestamptz,
  last_path  text,
  primary key (day, bot)
);
alter table public.bot_hits enable row level security;
drop policy if exists "bot_hits: admin read" on public.bot_hits;
create policy "bot_hits: admin read" on public.bot_hits for select using (public.is_admin());

-- Same as update 036, plus: {"human": true} marks the visit as a real person.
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
  if (p_info->>'human') = 'true' then
    update public.visit_sessions set human = true where session_id = p_session and human is not true;
    return;   -- an interaction signal, not a page view
  end if;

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
          'people', count(*) filter (where human),
          'no_interaction', count(*) filter (where human is not true),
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
          select jsonb_build_object('city', v.city, 'region', v.region, 'country', v.country_code, 'source', v.source, 'human', v.human,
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
                 'device', s.device, 'browser', s.browser, 'os', s.os, 'landing', s.landing_path, 'pages', s.pages, 'human', s.human,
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

-- Admin → Visitors → Bots: bots and crawlers for the last p_days days (India time).
create or replace function public.admin_bot_analytics(p_days int default 7)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v_days int := greatest(1, least(coalesce(p_days, 7), 365));
  v_from date := (now() at time zone 'Asia/Kolkata')::date - (v_days - 1);
begin
  if not public.is_admin() then raise exception 'Admins only'; end if;
  return jsonb_build_object(
    'updated', (select max(last_seen) from public.bot_hits),
    'total', (select coalesce(sum(hits), 0) from public.bot_hits where day >= v_from),
    'blocked', (select coalesce(sum(blocked), 0) from public.bot_hits where day >= v_from),
    'categories', (select coalesce(jsonb_agg(jsonb_build_object('name', category, 'n', n) order by n desc), '[]') from (
        select category, sum(hits) n from public.bot_hits where day >= v_from group by category) t),
    'bots', (select coalesce(jsonb_agg(jsonb_build_object('bot', bot, 'category', category, 'hits', hits, 'pages', pages,
               'blocked', blocked, 'last_seen', last_seen, 'last_path', last_path) order by hits desc), '[]') from (
        select bot, max(category) category, sum(hits) hits, sum(pages) pages, sum(blocked) blocked, max(last_seen) last_seen,
               (array_agg(last_path order by last_seen desc nulls last))[1] last_path
        from public.bot_hits where day >= v_from group by bot order by sum(hits) desc limit 60) t),
    'daily', (select coalesce(jsonb_agg(jsonb_build_object('day', d::date, 'hits',
               (select coalesce(sum(hits), 0) from public.bot_hits b where b.day = d::date)) order by d), '[]')
             from generate_series(v_from, (now() at time zone 'Asia/Kolkata')::date, interval '1 day') d)
  );
end;
$$;
revoke all on function public.admin_bot_analytics(int) from public;
grant execute on function public.admin_bot_analytics(int) to authenticated;

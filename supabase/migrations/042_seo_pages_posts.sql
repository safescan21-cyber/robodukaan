-- PCBDukaan update 042: Admin → SEO (Products, Pages, Posts).
--   products.focus_keyword – the one search phrase a product page should rank for (next to update 041's fields)
--   page_seo               – Google title, description and keywords for pages that aren't products
--   blog_posts             – articles written in Admin → SEO → Posts, shown on /blog once published
-- Only adds things: no existing column, row or setting is changed or removed. Safe to run more than once.

-- ── 1. Products ───────────────────────────────────────────────────────────────────────
alter table public.products add column if not exists focus_keyword text check (focus_keyword is null or length(focus_keyword) <= 100);

-- ── 2. Pages (home, categories, repair, error codes, CNC machines, contact) ───────────
-- No row, or an empty field = the page keeps its built-in text. The admin form keeps titles to 60 and
-- descriptions to 155 characters; the limits here are wider so the older homepage text below fits as it is.
create table if not exists public.page_seo (
  path            text primary key check (path ~ '^/[a-z0-9/-]*$' and length(path) <= 200),
  seo_title       text check (seo_title is null or length(seo_title) <= 120),
  seo_description text check (seo_description is null or length(seo_description) <= 320),
  search_keywords text check (search_keywords is null or length(search_keywords) <= 1000),
  focus_keyword   text check (focus_keyword is null or length(focus_keyword) <= 100),
  updated_at      timestamptz not null default now()
);
alter table public.page_seo enable row level security;
drop policy if exists "page_seo: public read" on public.page_seo;
create policy "page_seo: public read" on public.page_seo for select using (true);
drop policy if exists "page_seo: admin write" on public.page_seo;
create policy "page_seo: admin write" on public.page_seo for all using (public.is_admin()) with check (public.is_admin());
grant select on public.page_seo to anon, authenticated;
grant insert, update, delete on public.page_seo to authenticated;

-- The homepage title and description saved earlier in SEO settings move to SEO → Pages → Home.
-- The original setting stays where it is.
insert into public.page_seo (path, seo_title, seo_description)
select '/', nullif(left(trim(value->>'title'), 120), ''), nullif(left(trim(value->>'description'), 320), '')
from public.site_content
where key = 'seo' and (trim(coalesce(value->>'title', '')) <> '' or trim(coalesce(value->>'description', '')) <> '')
on conflict (path) do nothing;

-- ── 3. Blog posts ─────────────────────────────────────────────────────────────────────
-- body: the article as the editor's own JSON (not HTML); the website turns it into a fixed set of safe elements.
create table if not exists public.blog_posts (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) between 3 and 80),
  title           text not null check (length(title) between 3 and 160),
  excerpt         text check (excerpt is null or length(excerpt) <= 300),
  cover_image     text check (cover_image is null or (cover_image ~ '^https?://' and length(cover_image) <= 1000)),
  cover_alt       text check (cover_alt is null or length(cover_alt) <= 200),
  body            jsonb not null default '{"type":"doc","content":[]}'::jsonb
                  check (jsonb_typeof(body) = 'object' and length(body::text) <= 500000),
  tags            text[] not null default '{}' check (cardinality(tags) <= 10),
  seo_title       text check (seo_title is null or length(seo_title) <= 60),
  seo_description text check (seo_description is null or length(seo_description) <= 155),
  search_keywords text check (search_keywords is null or length(search_keywords) <= 1000),
  focus_keyword   text check (focus_keyword is null or length(focus_keyword) <= 100),
  is_published    boolean not null default false,
  published_at    timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  check (not is_published or published_at is not null)
);
create index if not exists blog_posts_published_idx on public.blog_posts(is_published, published_at desc);
alter table public.blog_posts enable row level security;
drop policy if exists "blog_posts: public read published" on public.blog_posts;
create policy "blog_posts: public read published" on public.blog_posts for select using (is_published or public.is_admin());
drop policy if exists "blog_posts: admin write" on public.blog_posts;
create policy "blog_posts: admin write" on public.blog_posts for all using (public.is_admin()) with check (public.is_admin());
grant select on public.blog_posts to anon, authenticated;
grant insert, update, delete on public.blog_posts to authenticated;

-- PCBDukaan update 041: SEO words for each product, edited in Admin → Products (or loaded in bulk from a CSV).
--   seo_title        – the page title Google shows (blank = product name)
--   seo_description  – the Google snippet / meta description (blank = short description + price and stock)
--   search_keywords  – extra words customers type (other names, spellings, uses); used by the site search
-- Safe to run more than once.
alter table public.products add column if not exists seo_title       text check (seo_title is null or length(seo_title) <= 120);
alter table public.products add column if not exists seo_description text check (seo_description is null or length(seo_description) <= 320);
alter table public.products add column if not exists search_keywords text check (search_keywords is null or length(search_keywords) <= 1000);

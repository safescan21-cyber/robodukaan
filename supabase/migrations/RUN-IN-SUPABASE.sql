-- PCBDukaan update 033: Pneumatics category (SMC dealership) + "price on request" products.
-- * New shop category "Pneumatics". It stays hidden in the shop until it has at least one active product,
--   so nothing changes on the site until products are added (Admin → Products → Bulk upload).
-- * A product saved with price 0 is sold "on request": the site shows "Price on request" and a Request price
--   form instead of Add to cart. As a safety net, an order line with a price of 0 or less is refused here,
--   so such a product can never be ordered for free (the whole order is cancelled with a clear message).
-- * Admin → Categories can hide a whole category (and its products) from the shop, and show it again.
-- Safe to run more than once (keeps any changes you make to the category in Admin → Categories).

insert into public.categories (slug, name, description, icon, sort_order) values
  ('pneumatics', 'Pneumatics',
   'Genuine SMC pneumatic products: air cylinders, solenoid valves, FRL units, fittings and tubing, vacuum and sensors. Request a price.',
   'pneumatic', 13)
on conflict (slug) do nothing;

-- Show / hide a whole category (Admin → Categories → Edit → "Hide from the shop").
-- A hidden category, and every product in it, disappears from the shop for visitors: menus, category page,
-- search, product pages, compare, chat. Admins still see and edit everything. Untick to show it again;
-- each product keeps its own Active setting.
alter table public.categories add column if not exists is_hidden boolean not null default false;

create or replace function public.category_visible(cid bigint)
returns boolean language sql stable security definer set search_path = public as $$
  select not coalesce((select is_hidden from public.categories where id = cid), false);
$$;
grant execute on function public.category_visible(bigint) to anon, authenticated;

drop policy if exists "categories: public read" on public.categories;
create policy "categories: public read" on public.categories
  for select using (not is_hidden or public.is_admin());

drop policy if exists "products: public read active" on public.products;
create policy "products: public read active" on public.products
  for select using ((is_active and public.category_visible(category_id)) or public.is_admin());

create or replace function public.order_item_needs_price()
returns trigger language plpgsql set search_path = public as $$
begin
  if new.unit_price is null or new.unit_price <= 0 then
    raise exception '% is sold on request – please use Request price on its page', coalesce(new.name, 'An item');
  end if;
  if new.product_id is not null and exists (
    select 1 from public.products p join public.categories c on c.id = p.category_id
    where p.id = new.product_id and c.is_hidden
  ) then
    raise exception '% is not available right now', coalesce(new.name, 'An item');
  end if;
  return new;
end;
$$;

drop trigger if exists order_items_need_price on public.order_items;
create trigger order_items_need_price
  before insert on public.order_items
  for each row execute function public.order_item_needs_price();

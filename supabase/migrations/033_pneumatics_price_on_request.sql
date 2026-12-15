-- PCBDukaan update 033: Pneumatics category (SMC dealership) + "price on request" products.
-- * New shop category "Pneumatics". It stays hidden in the shop until it has at least one active product,
--   so nothing changes on the site until products are added (Admin → Products → Bulk upload).
-- * A product saved with price 0 is sold "on request": the site shows "Price on request" and a Request price
--   form instead of Add to cart. As a safety net, an order line with a price of 0 or less is refused here,
--   so such a product can never be ordered for free (the whole order is cancelled with a clear message).
-- Safe to run more than once (keeps any changes you make to the category in Admin → Categories).

insert into public.categories (slug, name, description, icon, sort_order) values
  ('pneumatics', 'Pneumatics',
   'Genuine SMC pneumatic products: air cylinders, solenoid valves, FRL units, fittings and tubing, vacuum and sensors. Request a price.',
   'pneumatic', 13)
on conflict (slug) do nothing;

create or replace function public.order_item_needs_price()
returns trigger language plpgsql set search_path = public as $$
begin
  if new.unit_price is null or new.unit_price <= 0 then
    raise exception '% is sold on request – please use Request price on its page', coalesce(new.name, 'An item');
  end if;
  return new;
end;
$$;

drop trigger if exists order_items_need_price on public.order_items;
create trigger order_items_need_price
  before insert on public.order_items
  for each row execute function public.order_item_needs_price();

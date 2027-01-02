-- PCBDukaan update 043: products imported to order.
--   lead_days_min / lead_days_max – working days before dispatch (e.g. 10 and 15). Empty = normal stock.
--   The product page, delivery dates, FAQ, chat and Google data then say "Imported to order" instead of "In stock".
-- Only adds two empty columns. Safe to run more than once.
alter table public.products add column if not exists lead_days_min smallint check (lead_days_min between 1 and 120);
alter table public.products add column if not exists lead_days_max smallint check (lead_days_max between 1 and 120);

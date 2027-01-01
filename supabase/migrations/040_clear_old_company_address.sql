-- PCBDukaan update 040: remove the old business address (Q-93, Shivalik Nagar, Haridwar) saved in
-- Admin → Company details. The owner asked to delete it; a new address goes in the same field later.
-- Only that old address is cleared: if a different address has been saved since, it is left alone.
-- Safe to run more than once.
update public.site_content
set value = jsonb_set(value, '{address}', '""'::jsonb), updated_at = now()
where key = 'company'
  and value ->> 'address' ilike '%Q-93%'
  and value ->> 'address' ilike '%Shivalik%';

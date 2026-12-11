-- PCBDukaan update 032: PCB repair requests without an account (site check, Dec 2026).
-- Visitors who are not logged in can now send name, mobile, board details and photos.
-- * Their photos go into the private pcb-repairs area under guest/… – guests can add files there
--   but never read, list or delete them (size and type limits from update 015 still apply).
-- * The request itself is created only through request_repair_guest(), which checks every field,
--   checks that each photo really was just uploaded and limits how many requests can be sent.
-- * Guest requests have no user_id; they are tracked on /track with the request number + mobile number.
-- Signed-in customers work exactly as before. Safe to run more than once.

alter table public.repair_requests alter column user_id drop not null;

drop policy if exists "pcb-repairs: guest upload" on storage.objects;
create policy "pcb-repairs: guest upload" on storage.objects for insert to anon
  with check (bucket_id = 'pcb-repairs' and (storage.foldername(name))[1] = 'guest');

create or replace function public.request_repair_guest(p jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_name    text := left(trim(coalesce(p->>'name', '')), 100);
  v_phone   text := regexp_replace(coalesce(p->>'phone', ''), '\D', '', 'g');
  v_email   text := nullif(left(trim(coalesce(p->>'email', '')), 200), '');
  v_board   text := left(trim(coalesce(p->>'board_type', '')), 100);
  v_device  text := nullif(left(trim(coalesce(p->>'device', '')), 200), '');
  v_problem text := trim(coalesce(p->>'problem', ''));
  v_qty     int;
  v_photos  text[];
  v_row     public.repair_requests;
begin
  if length(v_phone) = 12 and v_phone like '91%' then v_phone := substr(v_phone, 3); end if;
  if length(v_phone) = 11 and v_phone like '0%' then v_phone := substr(v_phone, 2); end if;
  if v_phone !~ '^[6-9][0-9]{9}$' then raise exception 'Please enter a valid 10-digit mobile number'; end if;
  if length(v_name) < 2 then raise exception 'Please enter your name'; end if;
  if v_email is not null and v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'Please enter a valid email address'; end if;
  if v_board = '' then raise exception 'Please choose the board type'; end if;
  if length(v_problem) < 5 or length(v_problem) > 3000 then raise exception 'Please describe the problem in 5 to 3000 characters'; end if;
  v_qty := case when coalesce(p->>'quantity', '') ~ '^[0-9]{1,4}$' then (p->>'quantity')::int else 1 end;
  v_qty := least(greatest(v_qty, 1), 1000);

  if jsonb_typeof(p->'photos') <> 'array' then raise exception 'Please add at least one photo of the board'; end if;
  select array_agg(v) into v_photos from (select distinct v from jsonb_array_elements_text(p->'photos') as e(v)) s;
  if v_photos is null then raise exception 'Please add at least one photo of the board'; end if;
  if array_length(v_photos, 1) > 8 then raise exception 'Up to 8 photos per request'; end if;
  -- Each photo must be a guest upload from the last two hours that no other request uses.
  if exists (
    select 1 from unnest(v_photos) as u(x)
    where x !~ '^guest/[A-Za-z0-9._-]+$'
       or not exists (select 1 from storage.objects o
                      where o.bucket_id = 'pcb-repairs' and o.name = x and o.created_at > now() - interval '2 hours')
       or exists (select 1 from public.repair_requests r where x = any(r.photos))
  ) then
    raise exception 'Please add the photos again – the upload was not found';
  end if;

  -- Spam limits (the website also limits requests per visitor).
  if (select count(*) from public.repair_requests
      where user_id is null and phone = v_phone and created_at > now() - interval '1 day') >= 3 then
    raise exception 'Too many requests from this mobile number today – please try again tomorrow';
  end if;
  if (select count(*) from public.repair_requests
      where user_id is null and created_at > now() - interval '1 hour') >= 30 then
    raise exception 'Too many requests right now – please try again in a little while';
  end if;

  insert into public.repair_requests (name, phone, email, board_type, device, problem, quantity, photos, urgent, wants_exchange)
  values (v_name, v_phone, v_email, v_board, v_device, v_problem, v_qty, v_photos,
          coalesce(p->>'urgent', '') = 'true', coalesce(p->>'wants_exchange', '') = 'true')
  returning * into v_row;
  return to_jsonb(v_row);
end;
$$;
revoke all on function public.request_repair_guest(jsonb) from public;
grant execute on function public.request_repair_guest(jsonb) to anon;

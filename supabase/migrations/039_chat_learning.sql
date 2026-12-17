-- PCBDukaan update 039: the chat learns from real customer chats.
-- Each saved customer question now also keeps the chat's own reply and the customer's 👍/👎 rating, so in
-- Admin → AI assistant you can approve a good reply (or correct a bad one) as one of your answers; the chat
-- then uses that answer for the same kind of question. Safe to run more than once.

alter table public.chat_questions add column if not exists turn_key     uuid;
alter table public.chat_questions add column if not exists answer       text check (answer is null or length(answer) <= 2000);
alter table public.chat_questions add column if not exists helpful      boolean;
alter table public.chat_questions add column if not exists status       text not null default 'new';
alter table public.chat_questions add column if not exists knowledge_id bigint references public.ai_knowledge(id) on delete set null;
alter table public.chat_questions add column if not exists reviewed_at  timestamptz;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'chat_questions_status_check') then
    alter table public.chat_questions add constraint chat_questions_status_check check (status in ('new', 'taught', 'ignored'));
  end if;
end $$;
create unique index if not exists chat_questions_turn_key_idx on public.chat_questions(turn_key) where turn_key is not null;
create index if not exists chat_questions_review_idx on public.chat_questions(status, created_at desc);

-- How often each of your answers was used by the chat (shown in Admin → AI assistant).
alter table public.ai_knowledge add column if not exists times_used int not null default 0;
alter table public.ai_knowledge add column if not exists last_used_at timestamptz;

-- The admin marks questions as taught or ignored.
drop policy if exists "chat_questions: admin update" on public.chat_questions;
create policy "chat_questions: admin update" on public.chat_questions for update using (public.is_admin()) with check (public.is_admin());

-- Same as log_chat_question, plus a random key for this chat turn (so the reply and the customer's rating
-- can be added to this row later) and the reply itself when it is known at once (quote, saved answer, busy).
create or replace function public.log_chat_turn(p_key uuid, p_question text, p_products int, p_knowledge int, p_mode text, p_answer text default null)
returns void language plpgsql security definer set search_path = public as $$
declare q text;
begin
  q := left(trim(coalesce(p_question, '')), 300);
  if length(q) < 2 or p_key is null then return; end if;
  -- no personal data: hide phone numbers and email addresses
  q := regexp_replace(q, '[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}', '•••@•••', 'g');
  q := regexp_replace(q, '\+?\d[\d\s-]{6,}\d', '•••', 'g');
  if (select count(*) from public.chat_questions where created_at > now() - interval '1 hour') > 2000 then return; end if;
  insert into public.chat_questions (turn_key, question, products, knowledge, mode, answer)
  values (p_key, q, greatest(0, least(coalesce(p_products, 0), 99)), greatest(0, least(coalesce(p_knowledge, 0), 99)),
          left(coalesce(p_mode, ''), 20), nullif(left(trim(coalesce(p_answer, '')), 2000), ''))
  on conflict do nothing;
  if random() < 0.01 then delete from public.chat_questions where created_at < now() - interval '90 days'; end if;
end;
$$;
revoke all on function public.log_chat_turn(uuid, text, int, int, text, text) from public;
grant execute on function public.log_chat_turn(uuid, text, int, int, text, text) to anon, authenticated;

-- The AI's reply, once it has finished writing it (only once, and only within 15 minutes).
create or replace function public.save_chat_answer(p_key uuid, p_answer text)
returns void language sql security definer set search_path = public as $$
  update public.chat_questions set answer = left(trim(p_answer), 2000)
  where turn_key = p_key and answer is null and length(trim(coalesce(p_answer, ''))) > 0
    and created_at > now() - interval '15 minutes';
$$;
revoke all on function public.save_chat_answer(uuid, text) from public;
grant execute on function public.save_chat_answer(uuid, text) to anon, authenticated;

-- The customer's 👍 / 👎 on a reply (they can change their mind within a day).
create or replace function public.rate_chat_answer(p_key uuid, p_helpful boolean)
returns void language sql security definer set search_path = public as $$
  update public.chat_questions set helpful = p_helpful
  where turn_key = p_key and p_helpful is not null and created_at > now() - interval '1 day';
$$;
revoke all on function public.rate_chat_answer(uuid, boolean) from public;
grant execute on function public.rate_chat_answer(uuid, boolean) to anon, authenticated;

-- Counts a use of one of your answers (the chat sent it word for word, or gave it to the AI).
create or replace function public.count_knowledge_use(p_ids bigint[])
returns void language sql security definer set search_path = public as $$
  update public.ai_knowledge set times_used = times_used + 1, last_used_at = now()
  where id = any(p_ids[1:3]) and is_active;
$$;
revoke all on function public.count_knowledge_use(bigint[]) from public;
grant execute on function public.count_knowledge_use(bigint[]) to anon, authenticated;

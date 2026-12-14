-- S7 Concierge: enquiry source, duplicate protection and anonymous usage counters.
-- Safe to run more than once.

-- 1. Where an enquiry came from. Existing rows become 'Website'.
alter table public.enquiries add column if not exists source text not null default 'Website';
do $$ begin
  alter table public.enquiries add constraint enquiries_source_check check (source in ('Website', 'AI Concierge'));
exception when duplicate_object then null; end $$;
create index if not exists enquiries_source_idx on public.enquiries (source);

-- 2. Concierge enquiries may omit email (e.g. a callback request); the website form still requires it in the API.
alter table public.enquiries alter column email set default '';

-- 3. Random token sent by the browser so a double-submitted enquiry is stored only once.
alter table public.enquiries add column if not exists client_token text;
create unique index if not exists enquiries_client_token_key on public.enquiries (client_token) where client_token is not null;

-- 4. Anonymous concierge usage counters. No names, contact details, IP addresses or message text.
create table if not exists public.concierge_events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  type text not null check (type in ('chat_open','whatsapp_click','plan_added','handover','quotation_requested','callback_requested','service_interest','ai_reply','ai_fallback')),
  services text[] not null default '{}' check (cardinality(services) <= 10)
);
create index if not exists concierge_events_created_idx on public.concierge_events (created_at desc);
alter table public.concierge_events enable row level security;

-- Staff may read the counters; only the server (service role, which bypasses RLS) writes them.
drop policy if exists "staff read concierge events" on public.concierge_events;
create policy "staff read concierge events" on public.concierge_events for select to authenticated using (public.admin_role() in ('owner','manager','viewer'));

-- 5. The concierge settings live in site_content under the key 'concierge'. They are read by the
--    server with the service role, so they are deliberately NOT added to the public-read policy.

-- Optional housekeeping: keep 13 months of counters.
-- delete from public.concierge_events where created_at < now() - interval '13 months';

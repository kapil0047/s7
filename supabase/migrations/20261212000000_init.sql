-- S7 Hospitality Services — initial schema
-- Run with the Supabase CLI (`supabase db push`) or paste into the SQL editor.

create extension if not exists pgcrypto;

-- ───────────────────────── Roles ─────────────────────────
create table if not exists public.admin_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'viewer' check (role in ('owner', 'manager', 'viewer')),
  display_name text,
  created_at timestamptz not null default now()
);

create or replace function public.admin_role() returns text
language sql stable security definer set search_path = public as $$
  select role from public.admin_profiles where user_id = auth.uid()
$$;

-- ───────────────────────── Enquiries ─────────────────────────
create table if not exists public.enquiries (
  id text primary key check (id ~ '^S7-[0-9]{6}-[A-Z2-9]{5}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  status text not null default 'New' check (status in ('New','Contacted','Follow-up','Quotation Sent','Confirmed','Completed','Cancelled')),
  name text not null check (char_length(name) between 2 and 120),
  phone text not null check (char_length(phone) between 7 and 32),
  email text not null check (char_length(email) <= 200),
  contact_method text not null check (contact_method in ('Phone call','WhatsApp','Email')),
  consent boolean not null check (consent),
  services jsonb not null default '[]'::jsonb,
  destination text default '',
  date_from date,
  date_to date,
  time_slot text default '',
  adults int not null default 0 check (adults >= 0),
  children int not null default 0 check (children >= 0),
  budget text default '',
  requirements text default '' check (char_length(requirements) <= 3000),
  source_page text default ''
);
create index if not exists enquiries_created_idx on public.enquiries (created_at desc);
create index if not exists enquiries_status_idx on public.enquiries (status);
create index if not exists enquiries_date_idx on public.enquiries (date_from);
create index if not exists enquiries_services_idx on public.enquiries using gin (services);

create table if not exists public.enquiry_notes (
  id uuid primary key default gen_random_uuid(),
  enquiry_id text not null references public.enquiries (id) on delete cascade,
  author text not null,
  body text not null check (char_length(body) <= 3000),
  created_at timestamptz not null default now()
);
create index if not exists enquiry_notes_enquiry_idx on public.enquiry_notes (enquiry_id);

-- ───────────────────────── Editable content ─────────────────────────
-- Keys used by the app: settings, services, experiences, gallery, availability
create table if not exists public.site_content (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by text
);

-- ───────────────────────── Row Level Security ─────────────────────────
-- The website writes enquiries through a server route using the service-role key
-- (never exposed to the browser). These policies govern direct access with user JWTs.
alter table public.admin_profiles enable row level security;
alter table public.enquiries enable row level security;
alter table public.enquiry_notes enable row level security;
alter table public.site_content enable row level security;

drop policy if exists "admins read own profile" on public.admin_profiles;
create policy "admins read own profile" on public.admin_profiles for select to authenticated using (user_id = auth.uid() or public.admin_role() = 'owner');
drop policy if exists "owners manage profiles" on public.admin_profiles;
create policy "owners manage profiles" on public.admin_profiles for all to authenticated using (public.admin_role() = 'owner') with check (public.admin_role() = 'owner');

drop policy if exists "staff read enquiries" on public.enquiries;
create policy "staff read enquiries" on public.enquiries for select to authenticated using (public.admin_role() in ('owner','manager','viewer'));
drop policy if exists "managers update enquiries" on public.enquiries;
create policy "managers update enquiries" on public.enquiries for update to authenticated using (public.admin_role() in ('owner','manager')) with check (public.admin_role() in ('owner','manager'));
-- No insert/delete policies for anon/authenticated: public submissions go through the validated server route only.

drop policy if exists "staff read notes" on public.enquiry_notes;
create policy "staff read notes" on public.enquiry_notes for select to authenticated using (public.admin_role() in ('owner','manager','viewer'));
drop policy if exists "managers add notes" on public.enquiry_notes;
create policy "managers add notes" on public.enquiry_notes for insert to authenticated with check (public.admin_role() in ('owner','manager'));

drop policy if exists "public reads content" on public.site_content;
create policy "public reads content" on public.site_content for select to anon, authenticated using (key in ('services','experiences','gallery','availability','settings'));
drop policy if exists "owners write content" on public.site_content;
create policy "owners write content" on public.site_content for all to authenticated using (public.admin_role() = 'owner') with check (public.admin_role() = 'owner');

-- ───────────────────────── Storage (gallery media) ─────────────────────────
insert into storage.buckets (id, name, public) values ('media', 'media', true) on conflict (id) do nothing;
drop policy if exists "public read media" on storage.objects;
create policy "public read media" on storage.objects for select using (bucket_id = 'media');
drop policy if exists "owners write media" on storage.objects;
create policy "owners write media" on storage.objects for insert to authenticated with check (bucket_id = 'media' and public.admin_role() = 'owner');
drop policy if exists "owners delete media" on storage.objects;
create policy "owners delete media" on storage.objects for delete to authenticated using (bucket_id = 'media' and public.admin_role() = 'owner');

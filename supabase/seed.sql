-- Grant dashboard access after creating a user in Supabase Auth (Dashboard → Authentication → Users).
-- Replace the email below, then run in the SQL editor.
insert into public.admin_profiles (user_id, role, display_name)
select id, 'owner', 'S7 Owner' from auth.users where email = 'owner@your-domain.com'
on conflict (user_id) do update set role = excluded.role;

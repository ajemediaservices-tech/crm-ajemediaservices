-- ============================================================================
-- ajemedia services - Seed Profiles Helper
-- 1. Buat 3 user di Supabase Auth -> Users dengan password default: admin123
--    - ryan@ajemediaservices.com
--    - romi@ajemediaservices.com
--    - fajar@ajemediaservices.com
-- 2. Jalankan SQL ini untuk memetakan username (ryan, romi, fajar) & role.
-- ============================================================================

insert into public.profiles (id, username, full_name, email, role, role_label)
select id, 'ryan', 'Ryan', email, 'backend_dev', 'Backend Dev'
from auth.users
where lower(email) like 'ryan%'
on conflict (id) do update
set username = excluded.username,
    full_name = excluded.full_name,
    role = excluded.role,
    role_label = excluded.role_label;

insert into public.profiles (id, username, full_name, email, role, role_label)
select id, 'romi', 'Romi', email, 'frontend_admin', 'Frontend Dev + Administrasi'
from auth.users
where lower(email) like 'romi%'
on conflict (id) do update
set username = excluded.username,
    full_name = excluded.full_name,
    role = excluded.role,
    role_label = excluded.role_label;

insert into public.profiles (id, username, full_name, email, role, role_label)
select id, 'fajar', 'Fajar', email, 'marketing_support', 'Marketing + Support Team'
from auth.users
where lower(email) like 'fajar%'
on conflict (id) do update
set username = excluded.username,
    full_name = excluded.full_name,
    role = excluded.role,
    role_label = excluded.role_label;

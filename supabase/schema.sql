-- ============================================================================
-- ajemedia services - Internal CRM Database Schema (Supabase / PostgreSQL)
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. TEAM PROFILES (Ryan, Romi, Fajar)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique,
  full_name text not null,
  email text not null unique,
  role text not null check (role in ('backend_dev', 'frontend_admin', 'marketing_support')),
  role_label text not null,
  responsibilities jsonb not null default '[]'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. CLIENTS (/Name)
create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  pic_name text not null,
  whatsapp text not null default '',
  email text not null default '',
  city text not null default '',
  segment text not null check (segment in ('UMKM', 'Perusahaan', 'Lembaga', 'Coursework', 'White-Label /en/')),
  currency text not null default 'IDR' check (currency in ('IDR', 'USD')),
  lead_source text not null default 'WhatsApp',
  notes text not null default '',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. CLIENT ASSET OWNERSHIP VAULT
create table if not exists public.client_assets (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  asset_type text not null check (asset_type in ('domain', 'hosting', 'ga4', 'gsc', 'gbp', 'gads', 'play_console')),
  provider_name text not null default '',
  registered_owner_name text not null default '',
  collaborator_access_ok boolean not null default false,
  expiry_date date,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. PROJECTS
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  title text not null,
  package_name text not null,
  category text not null check (category in ('Website Build', 'Paket Siap Online', 'Aplikasi PWA/Android', 'Retainer Bulanan', 'Coursework', 'International /en/')),
  stage text not null default 'konsultasi' check (stage in ('konsultasi', 'penawaran_dp', 'brief_bahan', 'desain_dev', 'qa_launch', 'retainer_selesai')),
  currency text not null default 'IDR' check (currency in ('IDR', 'USD')),
  contract_value_idr bigint not null default 0,
  revision_used int not null default 0,
  revision_max int not null default 2,
  lead_pic_id uuid references public.profiles(id) on delete set null,
  due_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. BRIEFS (/Brief)
create table if not exists public.briefs (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null unique references public.projects(id) on delete cascade,
  business_summary text not null default '',
  goals text not null default '',
  design_references text not null default '',
  pages_and_features text not null default '',
  assets_checklist jsonb not null default '{"logo": false, "photos": false, "copywriting": false, "domain_ready": false}'::jsonb,
  domain_preference text not null default '',
  target_golive date,
  is_locked boolean not null default false,
  locked_at timestamptz,
  updated_at timestamptz not null default now()
);

-- 6. MOUS (/MoU)
create table if not exists public.mous (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null unique references public.projects(id) on delete cascade,
  mou_number text not null unique,
  status text not null default 'draft' check (status in ('draft', 'sent', 'signed', 'bast_done')),
  scope_summary text not null default '',
  file_url text not null default '',
  pagespeed_proof_url text not null default '',
  signed_at timestamptz,
  bast_at timestamptz,
  updated_at timestamptz not null default now()
);

-- 7. INVOICES (/Invoice)
create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  invoice_number text not null unique,
  short_code text not null unique,
  type text not null default 'custom' check (type in ('dp_50', 'pelunasan_50', 'full_100', 'retainer', 'passthrough', 'custom')),
  type_label text not null default '',
  title text not null default '',
  description text not null default '',
  items jsonb not null default '[]'::jsonb,
  currency text not null default 'IDR' check (currency in ('IDR', 'USD')),
  amount_original numeric(14,2) not null default 0,
  amount_idr_net bigint not null default 0,
  discount_label text not null default '',
  discount_idr bigint not null default 0,
  status text not null default 'unpaid' check (status in ('unpaid', 'paid', 'overdue')),
  due_date date,
  paid_at timestamptz,
  payment_method text not null default 'Transfer Bank IDR',
  payment_instructions text not null default '',
  notes text not null default '',
  verified_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- 8. PASS-THROUGH COSTS (Domain, Hosting, Play Console, Gateway Fee)
create table if not exists public.passthrough_costs (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  description text not null,
  category text not null default 'Domain & Hosting',
  amount_idr bigint not null default 0,
  recorded_by uuid references public.profiles(id) on delete set null,
  incurred_at date not null default current_date,
  created_at timestamptz not null default now()
);

-- 9. OPEX TRANSACTIONS (20% Operational Pool & Expenses)
create table if not exists public.opex_transactions (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('in_20_percent', 'expense')),
  project_id uuid references public.projects(id) on delete set null,
  description text not null,
  amount_idr bigint not null default 0,
  recorded_by uuid references public.profiles(id) on delete set null,
  transaction_date date not null default current_date,
  created_at timestamptz not null default now()
);

-- 10. PAYROLL SETTLEMENTS (Locked after project is 100% paid: 20% OPEX / 80% / 3)
create table if not exists public.payroll_settlements (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null unique references public.projects(id) on delete cascade,
  period_month text not null,
  total_cash_in_idr bigint not null,
  total_passthrough_idr bigint not null,
  gross_revenue_idr bigint not null,
  opex_20_idr bigint not null,
  net_distributable_80_idr bigint not null,
  ryan_share_idr bigint not null,
  romi_share_idr bigint not null,
  fajar_share_idr bigint not null,
  settled_at timestamptz not null default now(),
  settled_by uuid references public.profiles(id) on delete set null
);

-- Updated_at trigger helper
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_updated_at_profiles on public.profiles;
create trigger set_updated_at_profiles before update on public.profiles for each row execute function public.handle_updated_at();

drop trigger if exists set_updated_at_clients on public.clients;
create trigger set_updated_at_clients before update on public.clients for each row execute function public.handle_updated_at();

drop trigger if exists set_updated_at_client_assets on public.client_assets;
create trigger set_updated_at_client_assets before update on public.client_assets for each row execute function public.handle_updated_at();

drop trigger if exists set_updated_at_projects on public.projects;
create trigger set_updated_at_projects before update on public.projects for each row execute function public.handle_updated_at();

drop trigger if exists set_updated_at_briefs on public.briefs;
create trigger set_updated_at_briefs before update on public.briefs for each row execute function public.handle_updated_at();

drop trigger if exists set_updated_at_mous on public.mous;
create trigger set_updated_at_mous before update on public.mous for each row execute function public.handle_updated_at();

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- Only authenticated team members can read/write internal CRM tables.
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.clients enable row level security;
alter table public.client_assets enable row level security;
alter table public.projects enable row level security;
alter table public.briefs enable row level security;
alter table public.mous enable row level security;
alter table public.invoices enable row level security;
alter table public.passthrough_costs enable row level security;
alter table public.opex_transactions enable row level security;
alter table public.payroll_settlements enable row level security;

-- Helper: check if current user is an active team member
create or replace function public.is_team_member()
returns boolean
language sql
stable
security definer
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and is_active = true
  );
$$;

-- Helper: check if current user can manage financial verification (Ryan or Romi)
create or replace function public.can_manage_finance()
returns boolean
language sql
stable
security definer
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
      and is_active = true
      and role in ('backend_dev', 'frontend_admin')
  );
$$;

-- Policies for authenticated team members
create policy "Team can read profiles" on public.profiles for select to authenticated using (true);
create policy "Users can update own profile" on public.profiles for update to authenticated using (auth.uid() = id);
create policy "Admin/BE manage profiles" on public.profiles for all to authenticated using (public.can_manage_finance()) with check (public.can_manage_finance());

-- Public login helper: resolve email from username (case-insensitive)
create or replace function public.get_email_by_username(p_username text)
returns text
language sql
stable
security definer
as $$
  select email
  from public.profiles
  where lower(username) = lower(trim(p_username))
    and is_active = true
  limit 1;
$$;

grant execute on function public.get_email_by_username(text) to anon, authenticated;

create policy "Team full access clients" on public.clients for all to authenticated using (public.is_team_member()) with check (public.is_team_member());
create policy "Team full access client_assets" on public.client_assets for all to authenticated using (public.is_team_member()) with check (public.is_team_member());
create policy "Team full access projects" on public.projects for all to authenticated using (public.is_team_member()) with check (public.is_team_member());
create policy "Team full access briefs" on public.briefs for all to authenticated using (public.is_team_member()) with check (public.is_team_member());
create policy "Team full access mous" on public.mous for all to authenticated using (public.is_team_member()) with check (public.is_team_member());

create policy "Team full access invoices" on public.invoices for all to authenticated using (public.is_team_member()) with check (public.is_team_member());

create policy "Team full access passthrough" on public.passthrough_costs for all to authenticated using (public.is_team_member()) with check (public.is_team_member());

create policy "Team full access opex" on public.opex_transactions for all to authenticated using (public.is_team_member()) with check (public.is_team_member());

create policy "Team read payroll" on public.payroll_settlements for select to authenticated using (public.is_team_member());
create policy "Admin/BE manage payroll" on public.payroll_settlements for all to authenticated using (public.can_manage_finance()) with check (public.can_manage_finance());

-- ============================================================================
-- SECURE PUBLIC INVOICE RPC (/pay/[shortCode])
-- Exposes ONLY safe fields for a single invoice matching short_code.
-- ============================================================================
drop function if exists public.get_public_invoice(text);

create or replace function public.get_public_invoice(p_short_code text)
returns table (
  invoice_number text,
  short_code text,
  type text,
  type_label text,
  title text,
  description text,
  items jsonb,
  currency text,
  amount_original numeric,
  amount_idr_net bigint,
  discount_label text,
  discount_idr bigint,
  status text,
  due_date date,
  paid_at timestamptz,
  payment_method text,
  payment_instructions text,
  notes text,
  project_title text,
  package_name text,
  client_name text,
  client_pic text
)
language sql
stable
security definer
as $$
  select
    i.invoice_number,
    i.short_code,
    i.type,
    i.type_label,
    i.title,
    i.description,
    i.items,
    i.currency,
    i.amount_original,
    i.amount_idr_net,
    i.discount_label,
    i.discount_idr,
    i.status,
    i.due_date,
    i.paid_at,
    i.payment_method,
    i.payment_instructions,
    i.notes,
    p.title as project_title,
    p.package_name,
    c.name as client_name,
    c.pic_name as client_pic
  from public.invoices i
  join public.projects p on p.id = i.project_id
  join public.clients c on c.id = p.client_id
  where i.short_code = p_short_code
  limit 1;
$$;

grant execute on function public.get_public_invoice(text) to anon, authenticated;

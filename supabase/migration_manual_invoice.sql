-- ============================================================================
-- Migration: Keterangan Manual Lengkap pada Fitur Invoice
-- Jalankan di Supabase SQL Editor untuk database yang sudah ada.
-- Aman dijalankan berulang kali (idempotent).
-- ============================================================================

alter table public.invoices
  add column if not exists type_label text not null default '',
  add column if not exists title text not null default '',
  add column if not exists description text not null default '',
  add column if not exists items jsonb not null default '[]'::jsonb,
  add column if not exists payment_instructions text not null default '',
  add column if not exists notes text not null default '';

alter table public.invoices
  drop constraint if exists invoices_type_check;

alter table public.invoices
  add constraint invoices_type_check
  check (type in ('dp_50', 'pelunasan_50', 'full_100', 'retainer', 'passthrough', 'custom'));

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

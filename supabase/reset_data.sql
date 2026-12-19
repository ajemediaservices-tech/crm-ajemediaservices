-- ============================================================================
-- ajemedia services - Reset Data Operasional (Kosongkan CRM)
-- Menghapus semua data klien, proyek, brief, MoU, invoice, modal, OPEX, & gaji.
-- Akun login tim (auth.users & public.profiles) TETAP dipertahankan.
-- ============================================================================

truncate table
  public.payroll_settlements,
  public.opex_transactions,
  public.passthrough_costs,
  public.invoices,
  public.mous,
  public.briefs,
  public.client_assets,
  public.projects,
  public.clients
restart identity cascade;

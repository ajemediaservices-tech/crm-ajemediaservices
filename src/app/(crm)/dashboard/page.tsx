import Link from "next/link";
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  FileWarning,
  FolderKanban,
  Rocket,
  ShieldAlert,
  Sparkles,
  Wallet,
} from "lucide-react";
import {
  ProjectCashflowBarChart,
  RevenueCompositionDonut,
} from "@/components/DashboardCharts";
import { PROJECT_STAGES } from "@/lib/constants/team";
import { getCrmBundle } from "@/lib/data/crm-repository";
import { calculateCompanyRevenue } from "@/lib/finance/calculateSplit";
import { formatDateId, formatIdr } from "@/lib/format";
import { resolveInvoiceTypeLabel } from "@/lib/invoice-helpers";

export default async function DashboardPage() {
  const bundle = await getCrmBundle();
  const revenue = calculateCompanyRevenue(
    bundle.projects,
    bundle.invoices,
    bundle.passthroughCosts
  );

  const opexExpenses = bundle.opexTransactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amountIdr, 0);
  const netOpexBalance = revenue.settledOpex20Idr - opexExpenses;

  const activeProjects = bundle.projects.filter(
    (p) => p.stage !== "retainer_selesai"
  );
  const unpaidInvoices = bundle.invoices.filter((i) => i.status !== "paid");
  const unlockedBriefs = bundle.briefs.filter((b) => !b.isLocked);
  const unsignedMous = bundle.mous.filter(
    (m) => m.status === "draft" || m.status === "sent"
  );
  const incompleteAssets = bundle.assets.filter((a) => !a.collaboratorAccessOk);

  const clientById = new Map(bundle.clients.map((c) => [c.id, c]));
  const breakdownByProjectId = new Map(
    revenue.projectBreakdowns.map((b) => [b.projectId, b])
  );
  const settledCount = revenue.projectBreakdowns.filter(
    (b) => b.isFullyPaid
  ).length;
  const maxStageCount = Math.max(
    1,
    ...PROJECT_STAGES.map(
      (st) => bundle.projects.filter((p) => p.stage === st.key).length
    )
  );

  return (
    <div className="space-y-6">
      {/* Hero Banner with Modern Geometric Shapes */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#072d6b] via-[#0b4fb8] to-[#1a6ae6] text-white p-6 sm:p-7 shadow-md">
        {/* Decorative Geometric SVG Shapes */}
        <svg
          aria-hidden="true"
          viewBox="0 0 400 200"
          className="pointer-events-none absolute right-0 top-0 h-full w-auto opacity-20"
        >
          <polygon points="180,0 400,0 400,180" fill="#ffffff" />
          <polygon points="260,200 400,70 400,200" fill="#fbbf24" />
          <circle cx="150" cy="145" r="52" fill="#93c5fd" />
        </svg>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 backdrop-blur px-3 py-1 text-[11px] font-semibold text-blue-100">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              <span>
                Halo {bundle.currentUser.fullName} ({bundle.currentUser.roleLabel})
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Main Dashboard — ajemedia CRM
            </h1>
            <p className="text-xs sm:text-sm text-blue-100/90">
              Pantau progres proyek 6 tahap, status pelunasan klien, dan
              akumulasi gaji otomatis (<strong>20% OPEX / 80% dibagi 3</strong>{" "}
              setelah lunas penuh).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-2xl bg-white/12 backdrop-blur border border-white/20 px-4 py-3">
              <div className="text-[11px] text-blue-100 font-medium">
                Gaji Siap Cair / Orang
              </div>
              <div className="text-xl font-extrabold text-amber-300">
                {formatIdr(revenue.totalRyanIdr)}
              </div>
            </div>
            <Link
              href="/clients"
              className="inline-flex items-center gap-2 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-900 text-xs font-extrabold px-4 py-3 transition shadow-sm"
            >
              <Rocket className="h-4 w-4" />
              <span>Kelola Klien & Proyek</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white border border-slate-200/90 p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 mb-2">
            <span>Proyek Aktif</span>
            <span className="h-8 w-8 rounded-xl bg-blue-50 text-[#0b4fb8] flex items-center justify-center">
              <FolderKanban className="h-4 w-4" />
            </span>
          </div>
          <div className="text-2xl font-extrabold text-slate-900">
            {activeProjects.length}{" "}
            <span className="text-xs font-medium text-slate-400">
              / {bundle.projects.length} total
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {bundle.clients.length} klien · {settledCount} proyek lunas penuh
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200/90 p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 mb-2">
            <span>Total Uang Masuk</span>
            <span className="h-8 w-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Wallet className="h-4 w-4" />
            </span>
          </div>
          <div className="text-2xl font-extrabold text-slate-900">
            {formatIdr(revenue.totalCashInAllIdr)}
          </div>
          <p className="text-xs text-emerald-700 mt-1">
            Lunas: {formatIdr(revenue.settledCashInIdr)} · Tertahan:{" "}
            {formatIdr(revenue.pendingCashInIdr)}
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200/90 p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 mb-2">
            <span>Piutang Pelunasan</span>
            <span className="h-8 w-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="h-4 w-4" />
            </span>
          </div>
          <div className="text-2xl font-extrabold text-amber-700">
            {formatIdr(revenue.totalUnpaidReceivableIdr)}
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {unpaidInvoices.length} invoice menunggu pembayaran
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200/90 p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 mb-2">
            <span>Saldo Kas OPEX (20%)</span>
            <span className="h-8 w-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          </div>
          <div className="text-2xl font-extrabold text-indigo-700">
            {formatIdr(netOpexBalance)}
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Masuk {formatIdr(revenue.settledOpex20Idr)} · Keluar{" "}
            {formatIdr(opexExpenses)}
          </p>
        </div>
      </div>

      {/* Modern Visual Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RevenueCompositionDonut
          net80Idr={revenue.settledNet80Idr}
          opex20Idr={revenue.settledOpex20Idr}
          passthroughIdr={revenue.settledPassthroughIdr}
          pendingCashInIdr={revenue.pendingCashInIdr}
          totalCashInIdr={revenue.totalCashInAllIdr}
        />
        <ProjectCashflowBarChart breakdowns={revenue.projectBreakdowns} />
      </div>

      {/* 6-Stage Pipeline Visual Shape + Action Center */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Action Center */}
        <div className="lg:col-span-2 rounded-2xl bg-white border border-slate-200/90 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              Action Center — Prioritas Harian
            </h2>
            <span className="text-xs text-slate-400">Real-time</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-900 mb-1.5">
                <Clock className="h-4 w-4 text-amber-600" />
                <span>
                  Invoice Menunggu Pembayaran ({unpaidInvoices.length})
                </span>
              </div>
              {unpaidInvoices.length === 0 ? (
                <p className="text-xs text-slate-600">Semua invoice lunas.</p>
              ) : (
                <ul className="space-y-1.5">
                  {unpaidInvoices.slice(0, 4).map((inv) => {
                    const proj = bundle.projects.find(
                      (p) => p.id === inv.projectId
                    );
                    const cli = proj ? clientById.get(proj.clientId) : null;
                    return (
                      <li
                        key={inv.id}
                        className="text-xs flex items-center justify-between gap-2"
                      >
                        <Link
                          href={
                            cli ? `/clients/${cli.slug}/invoice` : "/clients"
                          }
                          className="font-semibold text-slate-800 hover:text-[#0b4fb8] truncate"
                        >
                          {cli?.name ?? inv.invoiceNumber} (
                          {resolveInvoiceTypeLabel(
                            inv.type,
                            inv.typeLabel,
                            "internal"
                          )}
                          )
                        </Link>
                        <span className="font-bold text-amber-800 shrink-0">
                          {formatIdr(inv.amountIdrNet)}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800 mb-1.5">
                <FileWarning className="h-4 w-4 text-[#0b4fb8]" />
                <span>Brief Belum Dikunci ({unlockedBriefs.length})</span>
              </div>
              {unlockedBriefs.length === 0 ? (
                <p className="text-xs text-slate-600">
                  Semua brief proyek sudah terkunci.
                </p>
              ) : (
                <ul className="space-y-1.5">
                  {unlockedBriefs.map((br) => {
                    const proj = bundle.projects.find(
                      (p) => p.id === br.projectId
                    );
                    const cli = proj ? clientById.get(proj.clientId) : null;
                    return (
                      <li key={br.id} className="text-xs">
                        <Link
                          href={cli ? `/clients/${cli.slug}/brief` : "/clients"}
                          className="font-semibold text-slate-700 hover:text-[#0b4fb8]"
                        >
                          {proj?.title ?? "Proyek"} → Lengkapi & Lock Brief
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800 mb-1.5">
                <FileWarning className="h-4 w-4 text-indigo-600" />
                <span>MoU Belum Ditandatangani ({unsignedMous.length})</span>
              </div>
              {unsignedMous.length === 0 ? (
                <p className="text-xs text-slate-600">
                  Seluruh MoU proyek aktif sudah bertanda tangan.
                </p>
              ) : (
                <ul className="space-y-1.5">
                  {unsignedMous.map((m) => {
                    const proj = bundle.projects.find(
                      (p) => p.id === m.projectId
                    );
                    const cli = proj ? clientById.get(proj.clientId) : null;
                    return (
                      <li key={m.id} className="text-xs">
                        <Link
                          href={cli ? `/clients/${cli.slug}/mou` : "/clients"}
                          className="font-semibold text-slate-700 hover:text-[#0b4fb8]"
                        >
                          {m.mouNumber} ({m.status})
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800 mb-1.5">
                <ShieldAlert className="h-4 w-4 text-emerald-600" />
                <span>
                  Asset Ownership Vault ({bundle.assets.length} tercatat)
                </span>
              </div>
              <p className="text-xs text-slate-600">
                {incompleteAssets.length === 0
                  ? "Seluruh aset klien yang tercatat sudah memberi akses kolaborator ke tim."
                  : `${incompleteAssets.length} aset belum memiliki akses kolaborator tim.`}
              </p>
            </div>
          </div>
        </div>

        {/* 6 Tahap Funnel Bar */}
        <div className="rounded-2xl bg-white border border-slate-200/90 p-5 shadow-xs space-y-3">
          <h2 className="text-base font-bold text-slate-900">
            Funnel 6 Tahap Route Map
          </h2>
          <div className="space-y-3">
            {PROJECT_STAGES.map((st) => {
              const count = bundle.projects.filter(
                (p) => p.stage === st.key
              ).length;
              const widthPct = Math.round((count / maxStageCount) * 100);
              return (
                <div key={st.key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800">{st.label}</span>
                    <span className="font-extrabold text-[#0b4fb8]">
                      {count}
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#072d6b] to-[#1d6ee8] transition-all"
                      style={{ width: `${count > 0 ? Math.max(12, widthPct) : 0}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Active Projects Table */}
      <div className="rounded-2xl bg-white border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">
            Daftar Proyek & Status Pembayaran
          </h2>
          <Link
            href="/revenue"
            className="text-xs font-semibold text-[#0b4fb8] hover:underline"
          >
            Buka Revenue & Gaji →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-5 py-3">Klien & Proyek</th>
                <th className="px-4 py-3">Tahap</th>
                <th className="px-4 py-3">Revisi</th>
                <th className="px-4 py-3">Deadline</th>
                <th className="px-4 py-3">Status Bagi Hasil</th>
                <th className="px-5 py-3 text-right">Akses Cepat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bundle.projects.map((proj) => {
                const client = clientById.get(proj.clientId);
                const fin = breakdownByProjectId.get(proj.id);
                const stageMeta = PROJECT_STAGES.find(
                  (s) => s.key === proj.stage
                );
                return (
                  <tr key={proj.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <div className="font-bold text-slate-900">
                        {proj.title}
                      </div>
                      <div className="text-xs text-slate-500">
                        {client?.name ?? "Klien"} · {proj.packageName}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-slate-700">
                      {stageMeta?.label ?? proj.stage}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-medium text-slate-600">
                      {proj.revisionUsed}/{proj.revisionMax}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      {formatDateId(proj.dueDate)}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex text-[11px] font-semibold px-2.5 py-1 rounded-full ${
                          fin?.isFullyPaid
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-amber-50 text-amber-800 border border-amber-200"
                        }`}
                      >
                        {fin?.settlementLabel ?? "Menunggu"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {client && (
                        <div className="inline-flex items-center gap-1.5 text-xs font-semibold">
                          <Link
                            href={`/clients/${client.slug}/name`}
                            className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
                          >
                            /Name
                          </Link>
                          <Link
                            href={`/clients/${client.slug}/brief`}
                            className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
                          >
                            /Brief
                          </Link>
                          <Link
                            href={`/clients/${client.slug}/invoice`}
                            className="px-2 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-[#0b4fb8]"
                          >
                            /Invoice
                          </Link>
                          <Link
                            href={`/clients/${client.slug}/mou`}
                            className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
                          >
                            /MoU
                          </Link>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

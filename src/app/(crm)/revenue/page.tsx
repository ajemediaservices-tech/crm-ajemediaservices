import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  Calculator,
  CheckCircle2,
  Clock,
  Lock,
  Pencil,
  Trash2,
  TrendingUp,
  Wallet,
} from "lucide-react";
import {
  addOpexExpenseAction,
  deleteOpexExpenseAction,
  updateOpexExpenseAction,
} from "@/app/actions/crm";
import { getCrmBundle } from "@/lib/data/crm-repository";
import { calculateCompanyRevenue } from "@/lib/finance/calculateSplit";
import { formatDateId, formatIdr } from "@/lib/format";

export default async function RevenuePage() {
  const bundle = await getCrmBundle();
  const revenue = calculateCompanyRevenue(
    bundle.projects,
    bundle.invoices,
    bundle.passthroughCosts
  );

  const clientById = new Map(bundle.clients.map((c) => [c.id, c]));
  const projectById = new Map(bundle.projects.map((p) => [p.id, p]));

  const settledRows = revenue.projectBreakdowns.filter((r) => r.isFullyPaid);
  const pendingRows = revenue.projectBreakdowns.filter((r) => !r.isFullyPaid);

  const opexExpenses = bundle.opexTransactions.filter(
    (t) => t.type === "expense"
  );
  const totalOpexExpenseIdr = opexExpenses.reduce(
    (sum, t) => sum + t.amountIdr,
    0
  );
  const remainingOpexBalanceIdr = revenue.settledOpex20Idr - totalOpexExpenseIdr;
  const opexUsedPct =
    revenue.settledOpex20Idr > 0
      ? Math.min(
          100,
          Math.round((totalOpexExpenseIdr / revenue.settledOpex20Idr) * 100)
        )
      : 0;
  const canRecordOpex = bundle.currentUser.permissions.verifyPaymentsAndOpex;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#0b4fb8] bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-full mb-2">
            <TrendingUp className="h-3.5 w-3.5" />
            <span>Finance & Payroll Engine</span>
          </span>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Revenue Company & Pembagian Gaji
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Otomatisasi per proyek <strong>Lunas Penuh (100% PAID)</strong>:
            Dana Kotor → <strong>20% Operasional</strong> →{" "}
            <strong>80% Dana Bersih ÷ 3</strong>.
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 px-4 py-2.5 flex items-center gap-4 text-xs shadow-xs">
          <div>
            <div className="text-slate-400 font-medium">Proyek Lunas</div>
            <div className="font-extrabold text-emerald-700 text-sm">
              {settledRows.length} proyek
            </div>
          </div>
          <div className="h-7 w-px bg-slate-200" />
          <div>
            <div className="text-slate-400 font-medium">Tertahan DP</div>
            <div className="font-extrabold text-amber-700 text-sm">
              {pendingRows.length} proyek
            </div>
          </div>
        </div>
      </div>

      {/* Modern Hero Allocation Card */}
      <div className="rounded-3xl bg-white border border-slate-200/90 p-6 shadow-xs space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left: Net Highlight */}
          <div className="lg:col-span-5 rounded-2xl bg-gradient-to-br from-[#072d6b] via-[#0b4fb8] to-[#1a6ae6] text-white p-5 relative overflow-hidden">
            <svg
              aria-hidden="true"
              viewBox="0 0 200 120"
              className="pointer-events-none absolute right-0 bottom-0 h-28 w-auto opacity-15"
            >
              <circle cx="160" cy="90" r="65" fill="#ffffff" />
              <polygon points="100,120 200,40 200,120" fill="#fbbf24" />
            </svg>
            <div className="relative z-10 space-y-3">
              <div className="text-xs font-semibold text-blue-100 uppercase tracking-wider">
                Total Dana Bersih (80% Siap Bagi)
              </div>
              <div className="text-3xl font-extrabold tracking-tight">
                {formatIdr(revenue.settledNet80Idr)}
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                <span className="px-2.5 py-1 rounded-full bg-white/15 font-semibold">
                  Dana Kotor: {formatIdr(revenue.settledGrossRevenueIdr)}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-amber-400 text-slate-900 font-bold">
                  Per Orang: {formatIdr(revenue.totalRyanIdr)}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Waterfall Breakdown + Progress Bar */}
          <div className="lg:col-span-7 space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-2xl bg-slate-50 border border-slate-100 p-3.5">
                <div className="text-[11px] font-semibold text-slate-500">
                  Cash-In Total
                </div>
                <div className="text-base font-extrabold text-slate-900 mt-1">
                  {formatIdr(revenue.totalCashInAllIdr)}
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">
                  Semua transaksi
                </div>
              </div>

              <div className="rounded-2xl bg-rose-50/70 border border-rose-100 p-3.5">
                <div className="text-[11px] font-semibold text-rose-700">
                  Pass-Through
                </div>
                <div className="text-base font-extrabold text-rose-700 mt-1">
                  - {formatIdr(revenue.settledPassthroughIdr)}
                </div>
                <div className="text-[10px] text-rose-500 mt-0.5">
                  Domain & hosting
                </div>
              </div>

              <div className="rounded-2xl bg-blue-50/70 border border-blue-100 p-3.5">
                <div className="text-[11px] font-semibold text-[#0b4fb8]">
                  Dana Kotor
                </div>
                <div className="text-base font-extrabold text-[#0b4fb8] mt-1">
                  {formatIdr(revenue.settledGrossRevenueIdr)}
                </div>
                <div className="text-[10px] text-blue-500 mt-0.5">
                  Proyek lunas penuh
                </div>
              </div>

              <div className="rounded-2xl bg-indigo-50/70 border border-indigo-100 p-3.5">
                <div className="text-[11px] font-semibold text-indigo-700">
                  Operasional (20%)
                </div>
                <div className="text-base font-extrabold text-indigo-700 mt-1">
                  {formatIdr(revenue.settledOpex20Idr)}
                </div>
                <div className="text-[10px] text-indigo-500 mt-0.5">
                  Alokasi kas perusahaan
                </div>
              </div>
            </div>

            {/* Visual 20% vs 80% Ratio Bar */}
            <div className="rounded-2xl bg-slate-50 border border-slate-100 p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-600">
                  Proporsi Pembagian Dana Kotor
                </span>
                <span className="text-slate-800">
                  20% OPEX · 80% Gaji Tim (26,67% / orang)
                </span>
              </div>
              <div className="h-3.5 w-full rounded-full overflow-hidden flex bg-slate-200">
                <div
                  className="bg-indigo-500 h-full"
                  style={{ width: "20%" }}
                  title="20% Kas Operasional"
                />
                <div
                  className="bg-[#0b4fb8] h-full border-l border-white/40"
                  style={{ width: "26.67%" }}
                  title="Ryan 26.67%"
                />
                <div
                  className="bg-blue-500 h-full border-l border-white/40"
                  style={{ width: "26.67%" }}
                  title="Romi 26.67%"
                />
                <div
                  className="bg-sky-500 h-full border-l border-white/40"
                  style={{ width: "26.66%" }}
                  title="Fajar 26.67%"
                />
              </div>
              <div className="flex flex-wrap gap-4 text-[11px] text-slate-600 pt-0.5">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-indigo-500" />
                  OPEX (20%)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#0b4fb8]" />
                  Ryan (26,67%)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-blue-500" />
                  Romi (26,67%)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-sky-500" />
                  Fajar (26,67%)
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3 Modern Payroll Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            initial: "RY",
            name: "Ryan",
            role: "Backend Dev",
            share: revenue.totalRyanIdr,
            badgeBg: "bg-[#0b4fb8] text-white",
            ring: "border-blue-200/80",
          },
          {
            initial: "RM",
            name: "Romi",
            role: "Frontend Dev + Administrasi",
            share: revenue.totalRomiIdr,
            badgeBg: "bg-indigo-600 text-white",
            ring: "border-indigo-200/80",
          },
          {
            initial: "FJ",
            name: "Fajar",
            role: "Marketing + Support Team",
            share: revenue.totalFajarIdr,
            badgeBg: "bg-amber-500 text-slate-950",
            ring: "border-amber-200/80",
          },
        ].map((person) => (
          <div
            key={person.name}
            className={`rounded-2xl bg-white border ${person.ring} p-5 shadow-xs flex flex-col justify-between gap-4`}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`h-11 w-11 rounded-2xl font-extrabold text-sm flex items-center justify-center shadow-xs ${person.badgeBg}`}
                >
                  {person.initial}
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-slate-900">
                    {person.name}
                  </h2>
                  <p className="text-xs text-slate-500">{person.role}</p>
                </div>
              </div>
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                1/3 × 80%
              </span>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-100 p-3.5 flex items-end justify-between">
              <div>
                <div className="text-[11px] font-semibold text-slate-500">
                  Total Gaji Siap Cair
                </div>
                <div className="text-2xl font-extrabold text-slate-900 mt-0.5">
                  {formatIdr(person.share)}
                </div>
              </div>
              <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                {settledRows.length} proyek lunas
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Proyek Tertahan (Baru DP / Belum Lunas) */}
      {pendingRows.length > 0 && (
        <div className="rounded-2xl bg-amber-50/70 border border-amber-200 p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-amber-700" />
              <h2 className="text-sm font-extrabold text-amber-950">
                Dana Tertahan — Menunggu Pelunasan Penuh ({pendingRows.length}{" "}
                proyek)
              </h2>
            </div>
            <span className="text-xs font-bold text-amber-800">
              Total DP Tertahan: {formatIdr(revenue.pendingCashInIdr)}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {pendingRows.map((row) => {
              const proj = projectById.get(row.projectId);
              const client = proj ? clientById.get(proj.clientId) : null;
              return (
                <div
                  key={row.projectId}
                  className="rounded-xl bg-white border border-amber-200/80 p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-slate-900 truncate">
                      {row.projectTitle}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      Sudah masuk:{" "}
                      <strong className="text-slate-800">
                        {formatIdr(row.totalCashInIdr)}
                      </strong>{" "}
                      · Kurang:{" "}
                      <strong className="text-amber-700">
                        {formatIdr(row.unpaidAmountIdr)}
                      </strong>
                    </div>
                  </div>
                  <Link
                    href={
                      client ? `/clients/${client.slug}/invoice` : "/clients"
                    }
                    className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-bold px-3 py-1.5 transition"
                  >
                    <span>Pelunasan</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tabel Rincian Proyek Lunas */}
      <div className="rounded-2xl bg-white border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calculator className="h-4 w-4 text-[#0b4fb8]" />
            <h2 className="text-base font-bold text-slate-900">
              Ledger Pembagian Per Proyek
            </h2>
          </div>
          <span className="text-xs text-slate-500">
            Klik nama proyek untuk kelola invoice
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 uppercase text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-5 py-3">Proyek</th>
                <th className="px-3 py-3 text-right">Cash-In</th>
                <th className="px-3 py-3 text-right">Pass-Through</th>
                <th className="px-3 py-3 text-right">Dana Kotor</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3 text-right">OPEX (20%)</th>
                <th className="px-3 py-3 text-right">Bersih (80%)</th>
                <th className="px-3 py-3 text-right">Ryan</th>
                <th className="px-3 py-3 text-right">Romi</th>
                <th className="px-5 py-3 text-right">Fajar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {revenue.projectBreakdowns.map((row) => {
                const proj = projectById.get(row.projectId);
                const client = proj ? clientById.get(proj.clientId) : null;
                return (
                  <tr key={row.projectId} className="hover:bg-slate-50/80">
                    <td className="px-5 py-3.5">
                      <Link
                        href={
                          client
                            ? `/clients/${client.slug}/invoice`
                            : "/clients"
                        }
                        className="font-bold text-slate-900 hover:text-[#0b4fb8]"
                      >
                        {row.projectTitle}
                      </Link>
                      {row.unpaidAmountIdr > 0 && (
                        <div className="text-[11px] text-amber-700">
                          Sisa tagihan: {formatIdr(row.unpaidAmountIdr)}
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-3.5 text-right font-semibold text-slate-800">
                      {formatIdr(row.totalCashInIdr)}
                    </td>
                    <td className="px-3 py-3.5 text-right text-rose-700">
                      {row.totalPassthroughIdr > 0
                        ? `- ${formatIdr(row.totalPassthroughIdr)}`
                        : "Rp0"}
                    </td>
                    <td className="px-3 py-3.5 text-right font-bold text-[#0b4fb8]">
                      {formatIdr(row.grossRevenueIdr)}
                    </td>
                    <td className="px-3 py-3.5">
                      {row.isFullyPaid ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                          <CheckCircle2 className="h-3 w-3" />
                          <span>Lunas</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 font-semibold">
                          <Lock className="h-3 w-3" />
                          <span>Tertahan</span>
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-3.5 text-right font-semibold text-indigo-700">
                      {formatIdr(row.opex20Idr)}
                    </td>
                    <td className="px-3 py-3.5 text-right font-bold text-slate-900">
                      {formatIdr(row.netDistributable80Idr)}
                    </td>
                    <td className="px-3 py-3.5 text-right font-bold text-slate-800">
                      {formatIdr(row.ryanShareIdr)}
                    </td>
                    <td className="px-3 py-3.5 text-right font-bold text-slate-800">
                      {formatIdr(row.romiShareIdr)}
                    </td>
                    <td className="px-5 py-3.5 text-right font-bold text-slate-800">
                      {formatIdr(row.fajarShareIdr)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Buku Kas Operasional (Dana 20%) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-2xl bg-white border border-slate-200/90 p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Wallet className="h-4 w-4 text-indigo-600" />
              <h2 className="text-base font-bold text-slate-900">
                Buku Kas Operasional (Alokasi 20%)
              </h2>
            </div>
            <div className="text-xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-3 py-1 rounded-full">
              Saldo Tersisa: {formatIdr(remainingOpexBalanceIdr)}
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-100 p-3.5 space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-slate-600 font-medium">
                Penggunaan Kas OPEX ({opexUsedPct}% terpakai)
              </span>
              <span className="font-bold text-slate-800">
                {formatIdr(totalOpexExpenseIdr)} /{" "}
                {formatIdr(revenue.settledOpex20Idr)}
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full rounded-full bg-indigo-600"
                style={{ width: `${opexUsedPct}%` }}
              />
            </div>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5">
              <span className="font-semibold text-emerald-900">
                Total Pemasukan Kas 20% (dari proyek lunas penuh)
              </span>
              <span className="font-extrabold text-emerald-700">
                + {formatIdr(revenue.settledOpex20Idr)}
              </span>
            </div>

            {opexExpenses.map((exp) => (
              <div
                key={exp.id}
                className="rounded-xl bg-slate-50 border border-slate-100 px-3.5 py-2.5 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ArrowDownRight className="h-4 w-4 text-rose-600" />
                    <div>
                      <div className="font-bold text-slate-800">
                        {exp.description}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {formatDateId(exp.transactionDate)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-rose-700">
                      - {formatIdr(exp.amountIdr)}
                    </span>
                    {canRecordOpex && (
                      <form action={deleteOpexExpenseAction}>
                        <input type="hidden" name="opexId" value={exp.id} />
                        <button
                          type="submit"
                          className="text-rose-600 hover:text-rose-800 p-1 cursor-pointer"
                          title="Hapus pengeluaran"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </form>
                    )}
                  </div>
                </div>

                {canRecordOpex && (
                  <details className="rounded-lg border border-slate-200 bg-white">
                    <summary className="px-2.5 py-1 cursor-pointer list-none inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 hover:text-[#0b4fb8]">
                      <Pencil className="h-3 w-3" />
                      <span>Edit</span>
                    </summary>
                    <form
                      action={updateOpexExpenseAction}
                      className="p-2.5 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-4 gap-2"
                    >
                      <input type="hidden" name="opexId" value={exp.id} />
                      <input
                        name="description"
                        required
                        defaultValue={exp.description}
                        className="sm:col-span-2 rounded-lg border border-slate-200 px-2.5 py-1"
                      />
                      <input
                        name="amountIdr"
                        type="number"
                        required
                        defaultValue={exp.amountIdr}
                        className="rounded-lg border border-slate-200 px-2.5 py-1"
                      />
                      <button
                        type="submit"
                        className="rounded-lg bg-[#0b4fb8] text-white font-bold px-3 py-1 cursor-pointer"
                      >
                        Simpan
                      </button>
                    </form>
                  </details>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200/90 p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900">
            Catat Pengeluaran Operasional
          </h3>
          <p className="text-xs text-slate-500">
            Pengeluaran diambil dari porsi 20% Kas Operasional (tools,
            internet, hosting internal, iklan ajemedia).
          </p>

          <form action={addOpexExpenseAction} className="space-y-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Keterangan Pengeluaran
              </label>
              <input
                name="description"
                required
                placeholder="Contoh: Hosting Internal / Ads IG"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Nominal (IDR)
              </label>
              <input
                name="amountIdr"
                type="number"
                required
                min={1}
                placeholder="250000"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Tanggal
              </label>
              <input
                name="transactionDate"
                type="date"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-2.5 cursor-pointer"
            >
              Simpan Pengeluaran OPEX
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

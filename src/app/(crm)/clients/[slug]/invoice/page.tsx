import Link from "next/link";
import {
  CheckCircle2,
  ExternalLink,
  Pencil,
  Plus,
  Receipt,
  Trash2,
} from "lucide-react";
import {
  addPassthroughCostAction,
  createInvoiceAction,
  deleteInvoiceAction,
  deletePassthroughCostAction,
  markInvoicePaidAction,
  updateInvoiceAction,
} from "@/app/actions/crm";
import { ClientHeader } from "@/components/ClientHeader";
import { getClientContext } from "@/lib/data/client-context";
import { calculateProjectSplit } from "@/lib/finance/calculateSplit";
import {
  buildWhatsappLink,
  formatCurrency,
  formatDateId,
  formatIdr,
} from "@/lib/format";

const INVOICE_TYPE_LABEL: Record<string, string> = {
  dp_50: "DP 50%",
  pelunasan_50: "Pelunasan 50%",
  full_100: "Lunas 100%",
  retainer: "Retainer Bulanan",
  passthrough: "Pass-Through Domain/Hosting",
};

export default async function ClientInvoicePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const {
    bundle,
    client,
    primaryProject,
    invoices,
    passthroughCosts,
  } = await getClientContext(slug);

  if (!primaryProject) {
    return (
      <div className="space-y-6">
        <ClientHeader client={client} project={null} activeTab="invoice" />
        <div className="rounded-2xl bg-white border border-slate-200 p-6 text-sm text-slate-500">
          Klien belum memiliki proyek aktif.
        </div>
      </div>
    );
  }

  const split = calculateProjectSplit(
    primaryProject,
    invoices,
    passthroughCosts
  );
  const canVerify = bundle.currentUser.permissions.verifyPaymentsAndOpex;
  const canCreate = bundle.currentUser.permissions.manageInvoicesAndMou;

  return (
    <div className="space-y-6">
      <ClientHeader
        client={client}
        project={primaryProject}
        activeTab="invoice"
      />

      {/* Ringkasan Keuangan Proyek & Simulasi Split */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <div className="text-xs text-slate-500 font-semibold">
            Uang Masuk (Cash-In)
          </div>
          <div className="text-xl font-extrabold text-slate-900 mt-1">
            {formatIdr(split.totalCashInIdr)}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Sisa Tagihan: {formatIdr(split.unpaidAmountIdr)}
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <div className="text-xs text-slate-500 font-semibold">
            Pass-Through (Modal)
          </div>
          <div className="text-xl font-extrabold text-slate-900 mt-1">
            {formatIdr(split.totalPassthroughIdr)}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Domain / Hosting / Fee
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <div className="text-xs text-slate-500 font-semibold">
            Dana Kotor Proyek
          </div>
          <div className="text-xl font-extrabold text-[#0b4fb8] mt-1">
            {formatIdr(split.grossRevenueIdr)}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            {split.settlementLabel}
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <div className="text-xs text-slate-500 font-semibold">
            Operasional (20%)
          </div>
          <div className="text-xl font-extrabold text-indigo-700 mt-1">
            {formatIdr(split.opex20Idr)}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            {split.isFullyPaid ? "Siap masuk kas OPEX" : "Menunggu lunas 100%"}
          </div>
        </div>

        <div className="rounded-2xl bg-[#072d6b] text-white p-4">
          <div className="text-xs text-blue-100 font-semibold">
            Gaji / Orang (80% ÷ 3)
          </div>
          <div className="text-xl font-extrabold mt-1">
            {formatIdr(split.ryanShareIdr)}
          </div>
          <div className="text-[11px] text-blue-200 mt-1">
            {split.isFullyPaid
              ? "Ryan, Romi, Fajar (Lunas)"
              : "Tertahan sampai lunas penuh"}
          </div>
        </div>
      </div>

      {/* Daftar Invoice */}
      <div className="rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Receipt className="h-4 w-4 text-[#0b4fb8]" />
            <h2 className="text-base font-bold text-slate-900">
              Daftar Invoice (/Invoice)
            </h2>
          </div>
          <span className="text-xs text-slate-500">
            Kelola tagihan, modal pass-through, & verifikasi lunas (Tim Inti)
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {invoices.map((inv) => {
            const publicPath = `/pay/${inv.shortCode}`;
            const waText = `Halo Kak ${client.picName}, berikut tautan invoice ${inv.invoiceNumber} (${INVOICE_TYPE_LABEL[inv.type] ?? inv.type}) sebesar ${formatCurrency(inv.amountOriginal, inv.currency)} untuk ${primaryProject.title}:`;
            return (
              <div key={inv.id} className="p-4 sm:px-5 space-y-3">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">
                        {inv.invoiceNumber}
                      </span>
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                        {INVOICE_TYPE_LABEL[inv.type] ?? inv.type}
                      </span>
                      {inv.status === "paid" ? (
                        <span className="inline-flex items-center gap-1 text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                          <CheckCircle2 className="h-3 w-3" />
                          <span>PAID ({formatDateId(inv.paidAt)})</span>
                        </span>
                      ) : (
                        <span className="inline-flex text-[11px] px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 font-semibold uppercase">
                          {inv.status}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500">
                      Tagihan:{" "}
                      <strong className="text-slate-800">
                        {formatCurrency(inv.amountOriginal, inv.currency)}
                      </strong>{" "}
                      · Cair IDR:{" "}
                      <strong className="text-[#0b4fb8]">
                        {formatIdr(inv.amountIdrNet)}
                      </strong>{" "}
                      · Jatuh Tempo: {formatDateId(inv.dueDate)} ·{" "}
                      {inv.paymentMethod}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <Link
                      href={publicPath}
                      target="_blank"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold"
                    >
                      <span>Link Publik</span>
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                    {client.whatsapp && (
                      <a
                        href={buildWhatsappLink(client.whatsapp, waText)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-semibold"
                      >
                        WA
                      </a>
                    )}
                    {inv.status !== "paid" && canVerify && (
                      <form action={markInvoicePaidAction}>
                        <input type="hidden" name="invoiceId" value={inv.id} />
                        <input type="hidden" name="slug" value={client.slug} />
                        <button
                          type="submit"
                          className="px-3 py-1.5 rounded-lg bg-[#0b4fb8] hover:bg-[#072d6b] text-white font-bold cursor-pointer"
                        >
                          Tandai Lunas
                        </button>
                      </form>
                    )}
                    {canCreate && (
                      <form action={deleteInvoiceAction}>
                        <input type="hidden" name="invoiceId" value={inv.id} />
                        <input type="hidden" name="slug" value={client.slug} />
                        <button
                          type="submit"
                          className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                          title="Hapus invoice"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </form>
                    )}
                  </div>
                </div>

                {canCreate && (
                  <details className="rounded-xl border border-slate-200 bg-slate-50/70">
                    <summary className="px-3 py-1.5 cursor-pointer list-none inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 hover:text-[#0b4fb8]">
                      <Pencil className="h-3 w-3" />
                      <span>Edit Nominal / Termin / Status</span>
                    </summary>
                    <form
                      action={updateInvoiceAction}
                      className="p-3 pt-2 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-6 gap-2 items-end text-xs"
                    >
                      <input type="hidden" name="invoiceId" value={inv.id} />
                      <input type="hidden" name="slug" value={client.slug} />
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                          Termin
                        </label>
                        <select
                          name="type"
                          defaultValue={inv.type}
                          className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5"
                        >
                          <option value="dp_50">DP 50%</option>
                          <option value="pelunasan_50">Pelunasan 50%</option>
                          <option value="full_100">Lunas 100%</option>
                          <option value="retainer">Retainer</option>
                          <option value="passthrough">Pass-Through</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                          Nominal Asli
                        </label>
                        <input
                          name="amountOriginal"
                          type="number"
                          required
                          defaultValue={inv.amountOriginal}
                          className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                          Cair IDR
                        </label>
                        <input
                          name="amountIdrNet"
                          type="number"
                          required
                          defaultValue={inv.amountIdrNet}
                          className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                          Status
                        </label>
                        <select
                          name="status"
                          defaultValue={inv.status}
                          className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5"
                        >
                          <option value="unpaid">Unpaid</option>
                          <option value="paid">Paid</option>
                          <option value="overdue">Overdue</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                          Jatuh Tempo
                        </label>
                        <input
                          name="dueDate"
                          type="date"
                          defaultValue={inv.dueDate ?? ""}
                          className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5"
                        />
                      </div>
                      <button
                        type="submit"
                        className="rounded-lg bg-[#0b4fb8] hover:bg-[#072d6b] text-white font-bold py-1.5 px-3 cursor-pointer"
                      >
                        Simpan
                      </button>
                    </form>
                  </details>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form Terbitkan Invoice Baru */}
        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900">
            Terbitkan Invoice Tambahan
          </h3>
          {!canCreate ? (
            <p className="text-xs text-slate-500">
              Penerbitan invoice dilakukan oleh Romi (Administrasi) atau Ryan.
            </p>
          ) : (
            <form action={createInvoiceAction} className="grid grid-cols-2 gap-3">
              <input
                type="hidden"
                name="projectId"
                value={primaryProject.id}
              />
              <input type="hidden" name="slug" value={client.slug} />

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Jenis Termin
                </label>
                <select
                  name="type"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs bg-white"
                >
                  <option value="dp_50">DP 50%</option>
                  <option value="pelunasan_50">Pelunasan 50%</option>
                  <option value="full_100">Lunas 100%</option>
                  <option value="retainer">Retainer Bulanan</option>
                  <option value="passthrough">Pass-Through Domain/Host</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Mata Uang
                </label>
                <select
                  name="currency"
                  defaultValue={client.currency}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs bg-white"
                >
                  <option value="IDR">IDR</option>
                  <option value="USD">USD</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Nominal Tagihan (Sesuai Currency)
                </label>
                <input
                  name="amountOriginal"
                  type="number"
                  required
                  min={1}
                  placeholder="990000"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Nominal Cair IDR (untuk Split)
                </label>
                <input
                  name="amountIdrNet"
                  type="number"
                  required
                  min={1}
                  placeholder="990000"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Metode Bayar
                </label>
                <input
                  name="paymentMethod"
                  defaultValue={
                    client.currency === "USD"
                      ? "Wise Transfer (USD)"
                      : "Transfer Bank IDR"
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Jatuh Tempo
                </label>
                <input
                  name="dueDate"
                  type="date"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>

              <div className="col-span-2 flex justify-end pt-1">
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0b4fb8] hover:bg-[#072d6b] text-white text-xs font-bold px-4 py-2 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Buat Invoice</span>
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Biaya Pass-Through Proyek */}
        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900">
            Modal Pihak Ketiga (Pass-Through Proyek)
          </h3>
          <p className="text-xs text-slate-500">
            Biaya domain, hosting, Google Play Console, atau fee Wise/PayPal
            dikurangkan sebelum menghitung Dana Kotor.
          </p>

          <ul className="space-y-2 text-xs">
            {passthroughCosts.map((c) => (
              <li
                key={c.id}
                className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 border border-slate-100 px-3 py-2"
              >
                <div>
                  <span className="font-bold text-slate-800">
                    {c.description}
                  </span>
                  <span className="text-slate-500 ml-2">({c.category})</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-red-700">
                    - {formatIdr(c.amountIdr)}
                  </span>
                  {canVerify && (
                    <form action={deletePassthroughCostAction}>
                      <input type="hidden" name="costId" value={c.id} />
                      <input type="hidden" name="slug" value={client.slug} />
                      <button
                        type="submit"
                        className="text-red-600 hover:text-red-800 p-1 cursor-pointer"
                        title="Hapus modal"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </form>
                  )}
                </div>
              </li>
            ))}
            {passthroughCosts.length === 0 && (
              <li className="text-xs text-slate-400">
                Tidak ada biaya pass-through pada proyek ini.
              </li>
            )}
          </ul>

          {canVerify && (
            <form
              action={addPassthroughCostAction}
              className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-slate-100"
            >
              <input
                type="hidden"
                name="projectId"
                value={primaryProject.id}
              />
              <input type="hidden" name="slug" value={client.slug} />
              <input
                name="description"
                required
                placeholder="Domain .com / Hosting"
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
              <input
                name="amountIdr"
                type="number"
                required
                min={1}
                placeholder="Nominal IDR (mis. 225000)"
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-3 py-2 cursor-pointer"
              >
                + Catat Modal
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

import Link from "next/link";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import {
  createClientWithProjectAction,
  deleteClientAction,
  updateClientAction,
} from "@/app/actions/crm";
import { PACKAGE_CATALOG, PROJECT_STAGES } from "@/lib/constants/team";
import { getCrmBundle } from "@/lib/data/crm-repository";
import { calculateProjectSplit } from "@/lib/finance/calculateSplit";
import { formatIdr } from "@/lib/format";

export default async function ClientsPage() {
  const bundle = await getCrmBundle();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Client Management
        </h1>
        <p className="text-sm text-slate-500">
          CRUD penuh klien & proyek (dapat diakses oleh Ryan, Romi, dan Fajar)
          dengan struktur: <code>/Name</code>, <code>/Brief</code>,{" "}
          <code>/Invoice</code>, dan <code>/MoU</code>.
        </p>
      </div>

      {/* Add Client + Project Form */}
      <details className="rounded-2xl bg-white border border-slate-200 shadow-xs group">
        <summary className="px-5 py-4 cursor-pointer list-none flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-bold text-[#0b4fb8]">
            <Plus className="h-4 w-4" />
            <span>Tambah Klien & Proyek Baru</span>
          </div>
          <span className="text-xs text-slate-400 group-open:hidden">
            Klik untuk membuka form
          </span>
        </summary>

        <form
          action={createClientWithProjectAction}
          className="px-5 pb-5 pt-2 border-t border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Nama Bisnis / Klien *
            </label>
            <input
              name="name"
              required
              placeholder="Contoh: Kopi Senja Semarang"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Nama PIC *
            </label>
            <input
              name="picName"
              required
              placeholder="Nama pemilik / kontak utama"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              No. WhatsApp
            </label>
            <input
              name="whatsapp"
              placeholder="0812-xxxx-xxxx"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Email Klien
            </label>
            <input
              name="email"
              type="email"
              placeholder="klien@domain.com"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Kota / Negara
            </label>
            <input
              name="city"
              placeholder="Semarang / Singapore"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Segmen Klien
            </label>
            <select
              name="segment"
              defaultValue="UMKM"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
            >
              <option value="UMKM">UMKM</option>
              <option value="Perusahaan">Perusahaan</option>
              <option value="Lembaga">Lembaga</option>
              <option value="Coursework">Coursework</option>
              <option value="White-Label /en/">White-Label /en/</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Paket Layanan (Rate Card ajemedia)
            </label>
            <select
              name="packageName"
              defaultValue="Company Profile"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
            >
              {PACKAGE_CATALOG.map((pkg) => (
                <option key={pkg.name} value={pkg.name}>
                  {pkg.name} ({formatIdr(pkg.defaultPriceIdr)})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Nilai Kontrak IDR (Opsional / Override)
            </label>
            <input
              name="contractValueIdr"
              type="number"
              min={0}
              placeholder="Kosongkan untuk harga standar paket"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Skema Invoice Awal
            </label>
            <select
              name="paymentScheme"
              defaultValue="dp_50_50"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
            >
              <option value="dp_50_50">DP 50% + Pelunasan 50%</option>
              <option value="full_100">Lunas 100% di Muka / Retainer</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Judul Proyek (Opsional)
            </label>
            <input
              name="projectTitle"
              placeholder="Otomatis dari Paket & Nama Klien"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Sumber Lead
            </label>
            <input
              name="leadSource"
              defaultValue="WhatsApp / #mulai"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Target Deadline
            </label>
            <input
              name="dueDate"
              type="date"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>

          <div className="md:col-span-3 flex justify-end pt-2">
            <button
              type="submit"
              className="rounded-xl bg-[#0b4fb8] hover:bg-[#072d6b] text-white text-xs font-bold px-5 py-2.5 transition cursor-pointer"
            >
              Simpan Klien, Brief, MoU & Invoice
            </button>
          </div>
        </form>
      </details>

      {/* Client Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {bundle.clients.map((client) => {
          const project = bundle.projects.find((p) => p.clientId === client.id);
          const stage = PROJECT_STAGES.find((s) => s.key === project?.stage);
          const fin = project
            ? calculateProjectSplit(
                project,
                bundle.invoices.filter((i) => i.projectId === project.id),
                bundle.passthroughCosts.filter((c) => c.projectId === project.id)
              )
            : null;

          return (
            <div
              key={client.id}
              className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-base font-extrabold text-slate-900">
                      {client.name}
                    </h2>
                    <p className="text-xs text-slate-500">
                      PIC: {client.picName} · {client.city || "Remote"} ·{" "}
                      {client.segment}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${
                        fin?.isFullyPaid
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-amber-50 text-amber-800 border-amber-200"
                      }`}
                    >
                      {fin?.settlementLabel ?? "Baru"}
                    </span>
                    <form action={deleteClientAction}>
                      <input type="hidden" name="clientId" value={client.id} />
                      <button
                        type="submit"
                        className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                        title="Hapus klien"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </form>
                  </div>
                </div>

                {project && (
                  <div className="rounded-xl bg-slate-50 border border-slate-100 p-3 text-xs space-y-1">
                    <div className="font-bold text-slate-800">
                      {project.title}
                    </div>
                    <div className="text-slate-500 flex flex-wrap justify-between gap-2">
                      <span>{stage?.label ?? project.stage}</span>
                      <span className="font-bold text-slate-800">
                        Kontrak: {formatIdr(project.contractValueIdr)}
                      </span>
                    </div>
                  </div>
                )}

                <details className="rounded-xl border border-slate-200 bg-slate-50/70">
                  <summary className="px-3 py-1.5 cursor-pointer list-none inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 hover:text-[#0b4fb8]">
                    <Pencil className="h-3 w-3" />
                    <span>Edit Klien Cepat</span>
                  </summary>
                  <form
                    action={updateClientAction}
                    className="p-3 pt-2 border-t border-slate-200 grid grid-cols-2 gap-2 text-xs"
                  >
                    <input type="hidden" name="clientId" value={client.id} />
                    <input type="hidden" name="slug" value={client.slug} />
                    <input
                      name="name"
                      required
                      defaultValue={client.name}
                      placeholder="Nama Bisnis"
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                    />
                    <input
                      name="picName"
                      required
                      defaultValue={client.picName}
                      placeholder="PIC"
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                    />
                    <input
                      name="whatsapp"
                      defaultValue={client.whatsapp}
                      placeholder="WhatsApp"
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                    />
                    <input
                      name="city"
                      defaultValue={client.city}
                      placeholder="Kota"
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                    />
                    <input type="hidden" name="email" value={client.email} />
                    <input type="hidden" name="segment" value={client.segment} />
                    <input type="hidden" name="currency" value={client.currency} />
                    <input
                      type="hidden"
                      name="leadSource"
                      value={client.leadSource}
                    />
                    <input type="hidden" name="notes" value={client.notes} />
                    <div className="col-span-2 flex justify-end">
                      <button
                        type="submit"
                        className="rounded-lg bg-[#0b4fb8] hover:bg-[#072d6b] text-white font-bold px-3 py-1.5 cursor-pointer"
                      >
                        Simpan
                      </button>
                    </div>
                  </form>
                </details>
              </div>

              <div className="grid grid-cols-4 gap-2 pt-2 border-t border-slate-100 text-center text-xs font-bold">
                <Link
                  href={`/clients/${client.slug}/name`}
                  className="py-2 rounded-xl bg-slate-100 hover:bg-[#0b4fb8] hover:text-white text-slate-700 transition"
                >
                  /Name
                </Link>
                <Link
                  href={`/clients/${client.slug}/brief`}
                  className="py-2 rounded-xl bg-slate-100 hover:bg-[#0b4fb8] hover:text-white text-slate-700 transition"
                >
                  /Brief
                </Link>
                <Link
                  href={`/clients/${client.slug}/invoice`}
                  className="py-2 rounded-xl bg-blue-50 hover:bg-[#0b4fb8] hover:text-white text-[#0b4fb8] transition"
                >
                  /Invoice
                </Link>
                <Link
                  href={`/clients/${client.slug}/mou`}
                  className="py-2 rounded-xl bg-slate-100 hover:bg-[#0b4fb8] hover:text-white text-slate-700 transition"
                >
                  /MoU
                </Link>
              </div>
            </div>
          );
        })}

        {bundle.clients.length === 0 && (
          <div className="md:col-span-2 rounded-2xl bg-white border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500 flex flex-col items-center gap-2">
            <Search className="h-6 w-6 text-slate-400" />
            <span>Belum ada klien. Tambahkan klien pertama Anda di atas.</span>
          </div>
        )}
      </div>
    </div>
  );
}

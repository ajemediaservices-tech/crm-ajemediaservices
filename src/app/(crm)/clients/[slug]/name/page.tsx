import {
  CheckCircle2,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  XCircle,
} from "lucide-react";
import {
  addClientAssetAction,
  deleteAssetAction,
  deleteClientAction,
  toggleAssetAccessAction,
  updateClientAction,
  updateProjectStageAndRevisionAction,
} from "@/app/actions/crm";
import { ClientHeader } from "@/components/ClientHeader";
import {
  ASSET_TYPE_LABELS,
  PACKAGE_CATALOG,
  PROJECT_STAGES,
} from "@/lib/constants/team";
import { getClientContext } from "@/lib/data/client-context";
import { formatDateId, formatIdr } from "@/lib/format";

export default async function ClientNamePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { client, primaryProject, assets } = await getClientContext(slug);

  return (
    <div className="space-y-6">
      <ClientHeader
        client={client}
        project={primaryProject}
        activeTab="name"
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profil Klien + Edit & Delete */}
        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              Identitas Klien (/Name)
            </h2>
            <form action={deleteClientAction}>
              <input type="hidden" name="clientId" value={client.id} />
              <button
                type="submit"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-600 hover:text-red-800 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Hapus</span>
              </button>
            </form>
          </div>

          <dl className="space-y-2.5 text-xs">
            <div className="flex justify-between gap-2 border-b border-slate-100 pb-2">
              <dt className="text-slate-500">Nama Bisnis</dt>
              <dd className="font-bold text-slate-900 text-right">
                {client.name}
              </dd>
            </div>
            <div className="flex justify-between gap-2 border-b border-slate-100 pb-2">
              <dt className="text-slate-500">PIC</dt>
              <dd className="font-semibold text-slate-800">{client.picName}</dd>
            </div>
            <div className="flex justify-between gap-2 border-b border-slate-100 pb-2">
              <dt className="text-slate-500">WhatsApp</dt>
              <dd className="font-semibold text-slate-800">
                {client.whatsapp || "—"}
              </dd>
            </div>
            <div className="flex justify-between gap-2 border-b border-slate-100 pb-2">
              <dt className="text-slate-500">Email</dt>
              <dd className="font-semibold text-slate-800">
                {client.email || "—"}
              </dd>
            </div>
            <div className="flex justify-between gap-2 border-b border-slate-100 pb-2">
              <dt className="text-slate-500">Kota / Negara</dt>
              <dd className="font-semibold text-slate-800">
                {client.city || "—"}
              </dd>
            </div>
            <div className="flex justify-between gap-2 border-b border-slate-100 pb-2">
              <dt className="text-slate-500">Sumber Lead</dt>
              <dd className="font-semibold text-slate-800">
                {client.leadSource}
              </dd>
            </div>
            <div className="pt-1">
              <dt className="text-slate-500 mb-1">Catatan</dt>
              <dd className="text-slate-700 bg-slate-50 rounded-xl p-2.5">
                {client.notes || "Belum ada catatan tambahan."}
              </dd>
            </div>
          </dl>

          <details className="rounded-xl border border-slate-200 bg-slate-50/70">
            <summary className="px-3 py-2 cursor-pointer list-none flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-[#0b4fb8]">
              <Pencil className="h-3.5 w-3.5" />
              <span>Edit Data Klien</span>
            </summary>
            <form
              action={updateClientAction}
              className="p-3 pt-2 border-t border-slate-200 space-y-2.5 text-xs"
            >
              <input type="hidden" name="clientId" value={client.id} />
              <input type="hidden" name="slug" value={client.slug} />

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                  Nama Bisnis
                </label>
                <input
                  name="name"
                  required
                  defaultValue={client.name}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                    PIC
                  </label>
                  <input
                    name="picName"
                    required
                    defaultValue={client.picName}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                    WhatsApp
                  </label>
                  <input
                    name="whatsapp"
                    defaultValue={client.whatsapp}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                    Email
                  </label>
                  <input
                    name="email"
                    type="email"
                    defaultValue={client.email}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                    Kota / Negara
                  </label>
                  <input
                    name="city"
                    defaultValue={client.city}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                    Segmen
                  </label>
                  <select
                    name="segment"
                    defaultValue={client.segment}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5"
                  >
                    <option value="UMKM">UMKM</option>
                    <option value="Perusahaan">Perusahaan</option>
                    <option value="Lembaga">Lembaga</option>
                    <option value="Coursework">Coursework</option>
                    <option value="White-Label /en/">White-Label /en/</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                    Currency
                  </label>
                  <select
                    name="currency"
                    defaultValue={client.currency}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5"
                  >
                    <option value="IDR">IDR</option>
                    <option value="USD">USD</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                  Sumber Lead
                </label>
                <input
                  name="leadSource"
                  defaultValue={client.leadSource}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                  Catatan
                </label>
                <textarea
                  name="notes"
                  rows={2}
                  defaultValue={client.notes}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                />
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="rounded-lg bg-[#0b4fb8] hover:bg-[#072d6b] text-white font-bold px-3.5 py-1.5 cursor-pointer"
                >
                  Simpan Profil
                </button>
              </div>
            </form>
          </details>
        </div>

        {/* Status & Edit Proyek */}
        {primaryProject && (
          <div className="lg:col-span-2 rounded-2xl bg-white border border-slate-200 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">
                Detail Proyek, Tahap & Kuota Revisi
              </h2>
              <span className="text-xs font-bold text-[#0b4fb8]">
                Nilai Kontrak: {formatIdr(primaryProject.contractValueIdr)}
              </span>
            </div>

            <form
              action={updateProjectStageAndRevisionAction}
              className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end"
            >
              <input type="hidden" name="projectId" value={primaryProject.id} />
              <input type="hidden" name="slug" value={client.slug} />

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Judul Proyek
                </label>
                <input
                  name="title"
                  defaultValue={primaryProject.title}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Nilai Kontrak (IDR)
                </label>
                <input
                  name="contractValueIdr"
                  type="number"
                  min={0}
                  defaultValue={primaryProject.contractValueIdr}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Paket Layanan
                </label>
                <select
                  name="packageName"
                  defaultValue={primaryProject.packageName}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
                >
                  {PACKAGE_CATALOG.map((pkg) => (
                    <option key={pkg.name} value={pkg.name}>
                      {pkg.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Target Deadline
                </label>
                <input
                  name="dueDate"
                  type="date"
                  defaultValue={primaryProject.dueDate ?? ""}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Tahap Route Map (6 Langkah)
                </label>
                <select
                  name="stage"
                  defaultValue={primaryProject.stage}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
                >
                  {PROJECT_STAGES.map((st) => (
                    <option key={st.key} value={st.key}>
                      {st.label} — {st.description}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Revisi Terpakai (Maks. {primaryProject.revisionMax}x)
                </label>
                <input
                  name="revisionUsed"
                  type="number"
                  min={0}
                  max={10}
                  defaultValue={primaryProject.revisionUsed}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              <div className="sm:col-span-3 flex items-center justify-between pt-2">
                <span className="text-xs text-slate-500">
                  Target saat ini: {formatDateId(primaryProject.dueDate)}
                </span>
                <button
                  type="submit"
                  className="rounded-xl bg-[#0b4fb8] hover:bg-[#072d6b] text-white text-xs font-bold px-4 py-2 transition cursor-pointer"
                >
                  Simpan Perubahan Proyek
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      {/* Asset Ownership Vault */}
      <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-emerald-600" />
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Client Asset Ownership Vault
            </h2>
            <p className="text-xs text-slate-500">
              Seluruh aset terdaftar atas nama klien sejak hari pertama; tim
              ajemedia hanya memegang akses kolaborator.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 uppercase text-slate-500 border-y border-slate-200">
              <tr>
                <th className="px-4 py-2.5">Jenis Aset</th>
                <th className="px-4 py-2.5">Provider</th>
                <th className="px-4 py-2.5">Terdaftar Atas Nama</th>
                <th className="px-4 py-2.5">Expiry</th>
                <th className="px-4 py-2.5">Akses Tim</th>
                <th className="px-4 py-2.5 text-right">Hapus</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {assets.map((asset) => (
                <tr key={asset.id}>
                  <td className="px-4 py-3 font-bold text-slate-800">
                    {ASSET_TYPE_LABELS[asset.assetType]}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {asset.providerName || "—"}
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-800">
                    {asset.registeredOwnerName}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {formatDateId(asset.expiryDate)}
                  </td>
                  <td className="px-4 py-3">
                    <form action={toggleAssetAccessAction}>
                      <input type="hidden" name="assetId" value={asset.id} />
                      <input type="hidden" name="slug" value={client.slug} />
                      <input
                        type="hidden"
                        name="nextVal"
                        value={String(!asset.collaboratorAccessOk)}
                      />
                      <button
                        type="submit"
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-semibold cursor-pointer ${
                          asset.collaboratorAccessOk
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-red-50 text-red-700 border border-red-200"
                        }`}
                      >
                        {asset.collaboratorAccessOk ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Akses OK</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="h-3.5 w-3.5" />
                            <span>Belum Ada Akses</span>
                          </>
                        )}
                      </button>
                    </form>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <form action={deleteAssetAction}>
                      <input type="hidden" name="assetId" value={asset.id} />
                      <input type="hidden" name="slug" value={client.slug} />
                      <button
                        type="submit"
                        className="text-red-600 hover:text-red-800 p-1 cursor-pointer"
                        title="Hapus aset"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
              {assets.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-4 text-center text-slate-400"
                  >
                    Belum ada aset tercatat untuk klien ini.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <form
          action={addClientAssetAction}
          className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end"
        >
          <input type="hidden" name="clientId" value={client.id} />
          <input type="hidden" name="slug" value={client.slug} />

          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Jenis Aset
            </label>
            <select
              name="assetType"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs bg-white"
            >
              {Object.entries(ASSET_TYPE_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Provider
            </label>
            <input
              name="providerName"
              placeholder="Cloudflare / Google"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Nama Pemilik Resmi *
            </label>
            <input
              name="registeredOwnerName"
              required
              placeholder="Nama/Email Klien"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Tanggal Renewal
            </label>
            <input
              name="expiryDate"
              type="date"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </div>
          <div className="flex items-center gap-2">
            <label className="inline-flex items-center gap-1.5 text-xs text-slate-600">
              <input type="checkbox" name="collaboratorAccessOk" defaultChecked />
              <span>Akses OK</span>
            </label>
            <button
              type="submit"
              className="ml-auto inline-flex items-center gap-1 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-3 py-2 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Tambah</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

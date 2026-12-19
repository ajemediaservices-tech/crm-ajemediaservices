import { ExternalLink, FileCheck2, Scale } from "lucide-react";
import { updateMouAction } from "@/app/actions/crm";
import { ClientHeader } from "@/components/ClientHeader";
import { getClientContext } from "@/lib/data/client-context";
import { formatDateId, formatIdr } from "@/lib/format";

export default async function ClientMouPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { bundle, client, primaryProject, mou } = await getClientContext(slug);

  if (!primaryProject) {
    return (
      <div className="space-y-6">
        <ClientHeader client={client} project={null} activeTab="mou" />
        <div className="rounded-2xl bg-white border border-slate-200 p-6 text-sm text-slate-500">
          Klien belum memiliki proyek aktif.
        </div>
      </div>
    );
  }

  const canManageMou = bundle.currentUser.permissions.manageInvoicesAndMou;

  return (
    <div className="space-y-6">
      <ClientHeader
        client={client}
        project={primaryProject}
        activeTab="mou"
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Draft / Preview Dokumen MoU */}
        <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2">
              <Scale className="h-5 w-5 text-[#0b4fb8]" />
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Ringkasan Perjanjian Kerja (/MoU)
                </h2>
                <p className="text-xs text-slate-500">
                  Nomor: <strong>{mou?.mouNumber ?? "MOU/AJM/DRAFT"}</strong>
                </p>
              </div>
            </div>
            <span className="text-xs font-bold uppercase px-2.5 py-1 rounded-full bg-blue-50 text-[#0b4fb8] border border-blue-200">
              {mou?.status ?? "draft"}
            </span>
          </div>

          <div className="space-y-3 text-xs text-slate-700 leading-relaxed bg-slate-50 rounded-xl p-4 border border-slate-200">
            <p>
              <strong>Pihak Pertama:</strong> ajemedia services (Semarang) — Tim
              Pelaksana (Ryan, Romi, Fajar).
            </p>
            <p>
              <strong>Pihak Kedua (Klien):</strong> {client.name} (PIC:{" "}
              {client.picName}).
            </p>
            <p>
              <strong>Paket & Nilai Kontrak:</strong> {primaryProject.packageName}{" "}
              ({formatIdr(primaryProject.contractValueIdr)}).
            </p>
            <p>
              <strong>Ruang Lingkup:</strong>{" "}
              {mou?.scopeSummary || primaryProject.packageName}
            </p>
            <hr className="border-slate-200" />
            <ul className="list-disc pl-4 space-y-1 text-slate-600">
              <li>
                <strong>Pembayaran:</strong> Termin DP 50% di awal dan Pelunasan
                50% sebelum serah terima akses penuh & kode sumber.
              </li>
              <li>
                <strong>Batas Revisi:</strong> Maksimal{" "}
                {primaryProject.revisionMax}x revisi terstruktur sesuai brief yang
                telah dikunci.
              </li>
              <li>
                <strong>Hak Cipta & Kepemilikan Aset:</strong> Mengacu pada{" "}
                <em>Ketentuan Layanan (UU No. 28 Tahun 2014)</em> dan{" "}
                <em>Kebijakan Privasi (UU No. 27 Tahun 2022)</em>, domain,
                source code, GA4, GSC, dan akun bisnis didaftarkan atas nama
                klien.
              </li>
              <li>
                <strong>Transparansi SEO & Iklan:</strong> ajemedia tidak
                menjanjikan peringkat #1 di Google; biaya iklan (ad spend)
                dibayarkan langsung oleh klien ke Google/Meta.
              </li>
            </ul>
          </div>

          <div className="flex flex-wrap gap-4 text-xs text-slate-500">
            <span>Ditandatangani: {formatDateId(mou?.signedAt)}</span>
            <span>BAST Serah Terima: {formatDateId(mou?.bastAt)}</span>
          </div>
        </div>

        {/* Form Update Status MoU & BAST */}
        <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <FileCheck2 className="h-5 w-5 text-emerald-600" />
            <h2 className="text-base font-bold text-slate-900">
              Status Kontrak & Serah Terima (BAST)
            </h2>
          </div>

          {!canManageMou ? (
            <p className="text-xs text-slate-500">
              Anda tidak memiliki akses untuk memperbarui dokumen MoU.
            </p>
          ) : (
            <form action={updateMouAction} className="space-y-4">
              <input type="hidden" name="projectId" value={primaryProject.id} />
              <input type="hidden" name="slug" value={client.slug} />

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Status Dokumen MoU
                </label>
                <select
                  name="status"
                  defaultValue={mou?.status ?? "draft"}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
                >
                  <option value="draft">Draft (Disiapkan)</option>
                  <option value="sent">Sent (Dikirim ke Klien)</option>
                  <option value="signed">Signed (Sudah Ditandatangani)</option>
                  <option value="bast_done">
                    BAST Selesai (Serah Terima + PageSpeed)
                  </option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Ringkasan Klausul / Ruang Lingkup Khusus
                </label>
                <textarea
                  name="scopeSummary"
                  rows={4}
                  defaultValue={mou?.scopeSummary ?? ""}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  URL File MoU PDF (Google Drive / Supabase Storage)
                </label>
                <input
                  name="fileUrl"
                  type="url"
                  defaultValue={mou?.fileUrl ?? ""}
                  placeholder="https://..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  URL Bukti PageSpeed Insights (Saat Serah Terima)
                </label>
                <input
                  name="pagespeedProofUrl"
                  type="url"
                  defaultValue={mou?.pagespeedProofUrl ?? ""}
                  placeholder="https://pagespeed.web.dev/..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                {mou?.pagespeedProofUrl ? (
                  <a
                    href={mou.pagespeedProofUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0b4fb8] hover:underline"
                  >
                    <span>Lihat Bukti PageSpeed</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <span />
                )}
                <button
                  type="submit"
                  className="rounded-xl bg-[#0b4fb8] hover:bg-[#072d6b] text-white text-xs font-bold px-5 py-2.5 cursor-pointer"
                >
                  Simpan Status MoU
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

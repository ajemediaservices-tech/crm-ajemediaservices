import { Lock, Unlock } from "lucide-react";
import { saveBriefAction, toggleLockBriefAction } from "@/app/actions/crm";
import { ClientHeader } from "@/components/ClientHeader";
import { getClientContext } from "@/lib/data/client-context";

export default async function ClientBriefPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { client, primaryProject, brief } = await getClientContext(slug);

  if (!primaryProject) {
    return (
      <div className="space-y-6">
        <ClientHeader client={client} project={null} activeTab="brief" />
        <div className="rounded-2xl bg-white border border-slate-200 p-6 text-sm text-slate-500">
          Klien belum memiliki proyek aktif.
        </div>
      </div>
    );
  }

  const isLocked = Boolean(brief?.isLocked);

  return (
    <div className="space-y-6">
      <ClientHeader
        client={client}
        project={primaryProject}
        activeTab="brief"
      />

      <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Brief Proyek & Ruang Lingkup (/Brief)
            </h2>
            <p className="text-xs text-slate-500">
              Kunci brief sebelum masuk tahap desain & koding agar mencegah
              perubahan ruang lingkup di luar kesepakatan.
            </p>
          </div>

          <form action={toggleLockBriefAction}>
            <input type="hidden" name="projectId" value={primaryProject.id} />
            <input type="hidden" name="slug" value={client.slug} />
            <input type="hidden" name="nextLocked" value={String(!isLocked)} />
            <button
              type="submit"
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer ${
                isLocked
                  ? "bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100"
                  : "bg-amber-500 hover:bg-amber-600 text-white"
              }`}
            >
              {isLocked ? (
                <>
                  <Lock className="h-3.5 w-3.5" />
                  <span>Brief Terkunci (Klik untuk Buka)</span>
                </>
              ) : (
                <>
                  <Unlock className="h-3.5 w-3.5" />
                  <span>Lock Brief Sekarang</span>
                </>
              )}
            </button>
          </form>
        </div>

        <form action={saveBriefAction} className="space-y-4">
          <input type="hidden" name="projectId" value={primaryProject.id} />
          <input type="hidden" name="slug" value={client.slug} />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                1. Ringkasan Bisnis Klien
              </label>
              <textarea
                name="businessSummary"
                rows={3}
                defaultValue={brief?.businessSummary ?? ""}
                placeholder="Produk/jasa utama, keunggulan, area layanan..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                2. Tujuan Proyek
              </label>
              <textarea
                name="goals"
                rows={3}
                defaultValue={brief?.goals ?? ""}
                placeholder="Leads WhatsApp, kredibilitas B2B, Google Maps..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                3. Referensi Desain (/contoh/* atau URL)
              </label>
              <textarea
                name="designReferences"
                rows={3}
                defaultValue={brief?.designReferences ?? ""}
                placeholder="https://ajemediaservices.com/contoh/company-profile/"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                4. Struktur Halaman & Fitur Teknis
              </label>
              <textarea
                name="pagesAndFeatures"
                rows={3}
                defaultValue={brief?.pagesAndFeatures ?? ""}
                placeholder="Beranda, Layanan, Galeri, Kontak + GA4 + GSC..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                5. Preferensi Domain
              </label>
              <input
                name="domainPreference"
                defaultValue={brief?.domainPreference ?? ""}
                placeholder="namabisnis.com / namabisnis.id"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Target Tanggal Go-Live
              </label>
              <input
                name="targetGolive"
                type="date"
                defaultValue={brief?.targetGolive ?? ""}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
            <div className="text-xs font-bold text-slate-700 mb-2.5">
              Checklist Kelengkapan Bahan dari Klien
            </div>
            <div className="flex flex-wrap gap-5 text-xs font-medium text-slate-700">
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  name="checkLogo"
                  defaultChecked={brief?.assetsChecklist.logo ?? false}
                />
                <span>Logo & Identitas Brand</span>
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  name="checkPhotos"
                  defaultChecked={brief?.assetsChecklist.photos ?? false}
                />
                <span>Foto Produk / Tim</span>
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  name="checkCopywriting"
                  defaultChecked={brief?.assetsChecklist.copywriting ?? false}
                />
                <span>Teks Profil / Harga Layanan</span>
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  name="checkDomainReady"
                  defaultChecked={brief?.assetsChecklist.domain_ready ?? false}
                />
                <span>Akses / Registrasi Domain Siap</span>
              </label>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="rounded-xl bg-[#0b4fb8] hover:bg-[#072d6b] text-white text-xs font-bold px-5 py-2.5 transition cursor-pointer"
            >
              Simpan Perubahan Brief
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Plus } from "lucide-react";
import {
  createClientWithProjectAction,
  type ClientCreateState,
} from "@/app/actions/crm";
import { PACKAGE_CATALOG } from "@/lib/constants/team";
import { formatIdr } from "@/lib/format";

const INITIAL_STATE: ClientCreateState = { error: null, success: null };

export function CreateClientForm() {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(
    createClientWithProjectAction,
    INITIAL_STATE
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
      setOpen(false);
    }
  }, [state.success]);

  return (
    <div className="rounded-2xl bg-white border border-slate-200 shadow-xs">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full px-5 py-4 flex items-center justify-between text-left cursor-pointer"
      >
        <div className="flex items-center gap-2 text-sm font-bold text-[#0b4fb8]">
          <Plus className="h-4 w-4" />
          <span>Tambah Klien & Proyek Baru</span>
        </div>
        <span className="text-xs text-slate-400">
          {open ? "Tutup form" : "Klik untuk membuka form"}
        </span>
      </button>

      {state.success && !open && (
        <div className="mx-5 mb-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-700">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{state.success}</span>
        </div>
      )}

      {open && (
        <form
          ref={formRef}
          action={formAction}
          className="px-5 pb-5 pt-3 border-t border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          {state.error && (
            <div className="md:col-span-3 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{state.error}</span>
            </div>
          )}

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
              <option value="manual">
                Buat manual nanti (tanpa invoice otomatis)
              </option>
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
              disabled={pending}
              className="rounded-xl bg-[#0b4fb8] hover:bg-[#072d6b] text-white text-xs font-bold px-5 py-2.5 transition cursor-pointer disabled:opacity-50"
            >
              {pending
                ? "Menyimpan..."
                : "Simpan Klien, Brief, MoU & Invoice"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

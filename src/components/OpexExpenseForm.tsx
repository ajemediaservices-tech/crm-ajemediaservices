"use client";

import { useActionState, useEffect, useRef } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import {
  addOpexExpenseAction,
  type OpexActionState,
} from "@/app/actions/crm";

const INITIAL_STATE: OpexActionState = { error: null, success: null };

export function OpexExpenseForm({ defaultDate }: { defaultDate: string }) {
  const [state, formAction, pending] = useActionState(
    addOpexExpenseAction,
    INITIAL_STATE
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
    }
  }, [state.success]);

  return (
    <form ref={formRef} action={formAction} className="space-y-3">
      {state.error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{state.error}</span>
        </div>
      )}

      {state.success && (
        <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
          <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{state.success}</span>
        </div>
      )}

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
          defaultValue={defaultDate}
          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
        />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-2.5 cursor-pointer disabled:opacity-60"
      >
        {pending ? "Menyimpan..." : "Simpan Pengeluaran OPEX"}
      </button>
    </form>
  );
}

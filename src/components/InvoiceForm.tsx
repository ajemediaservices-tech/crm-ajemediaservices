"use client";

import { useActionState, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Calculator,
  CheckCircle2,
  ListPlus,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import {
  createInvoiceAction,
  updateInvoiceAction,
  type InvoiceActionState,
} from "@/app/actions/crm";
import { formatCurrency } from "@/lib/format";
import {
  INVOICE_TYPE_PRESETS,
  resolveInvoiceTypeLabel,
} from "@/lib/invoice-helpers";
import type { CurrencyCode, Invoice, InvoiceType } from "@/types/crm";

interface DraftItemRow {
  rowKey: string;
  description: string;
  amount: string;
}

interface InvoiceFormProps {
  mode: "create" | "edit";
  projectId: string;
  projectTitle: string;
  slug: string;
  defaultCurrency: CurrencyCode;
  canVerify: boolean;
  invoice?: Invoice;
}

const INITIAL_STATE: InvoiceActionState = { error: null, success: null };

function toInitialRows(invoice?: Invoice): DraftItemRow[] {
  if (!invoice?.items || invoice.items.length === 0) return [];
  return invoice.items.map((item, idx) => ({
    rowKey: `init-${idx}-${item.description.slice(0, 8)}`,
    description: item.description,
    amount: item.amount !== null && item.amount > 0 ? String(item.amount) : "",
  }));
}

export function InvoiceForm({
  mode,
  projectId,
  projectTitle,
  slug,
  defaultCurrency,
  canVerify,
  invoice,
}: InvoiceFormProps) {
  const action = mode === "create" ? createInvoiceAction : updateInvoiceAction;
  const [state, formAction, pending] = useActionState(action, INITIAL_STATE);
  const formRef = useRef<HTMLFormElement>(null);

  const defaultPaymentMethod =
    (invoice?.currency ?? defaultCurrency) === "USD"
      ? "Wise Transfer (USD)"
      : "Transfer Bank IDR";

  const [invoiceType, setInvoiceType] = useState<InvoiceType>(
    invoice?.type ?? "custom"
  );
  const [typeLabel, setTypeLabel] = useState<string>(
    invoice
      ? resolveInvoiceTypeLabel(invoice.type, invoice.typeLabel, "internal")
      : ""
  );
  const [currency, setCurrency] = useState<CurrencyCode>(
    invoice?.currency ?? defaultCurrency
  );
  const [amountOriginal, setAmountOriginal] = useState<string>(
    invoice ? String(invoice.amountOriginal) : ""
  );
  const [amountIdrNet, setAmountIdrNet] = useState<string>(
    invoice ? String(invoice.amountIdrNet) : ""
  );
  const [netEditedManually, setNetEditedManually] = useState<boolean>(
    mode === "edit"
  );
  const [items, setItems] = useState<DraftItemRow[]>(() =>
    toInitialRows(invoice)
  );

  useEffect(() => {
    if (mode === "create" && state.success) {
      formRef.current?.reset();
      setInvoiceType("custom");
      setTypeLabel("");
      setCurrency(defaultCurrency);
      setAmountOriginal("");
      setAmountIdrNet("");
      setNetEditedManually(false);
      setItems([]);
    }
  }, [mode, state.success, defaultCurrency]);

  const itemsJson = useMemo(() => {
    const cleaned = items
      .map((row) => ({
        description: row.description.trim(),
        amount:
          row.amount.trim() !== "" && Number(row.amount) > 0
            ? Number(row.amount)
            : null,
      }))
      .filter((row) => row.description.length > 0);
    return JSON.stringify(cleaned);
  }, [items]);

  const itemsSubtotal = useMemo(() => {
    return items.reduce((sum, row) => {
      const val = Number(row.amount);
      return Number.isFinite(val) && val > 0 ? sum + val : sum;
    }, 0);
  }, [items]);

  function handleSelectPreset(presetType: InvoiceType, label: string) {
    setInvoiceType(presetType);
    setTypeLabel(presetType === "custom" ? "" : label);
  }

  function handleTypeLabelChange(value: string) {
    setTypeLabel(value);
    const matched = INVOICE_TYPE_PRESETS.find(
      (p) =>
        p.type !== "custom" &&
        p.label.toLowerCase() === value.trim().toLowerCase()
    );
    setInvoiceType(matched ? matched.type : "custom");
  }

  function handleAmountOriginalChange(value: string) {
    setAmountOriginal(value);
    if (currency === "IDR" && !netEditedManually) {
      setAmountIdrNet(value);
    }
  }

  function handleApplySubtotal() {
    if (itemsSubtotal <= 0) return;
    const str = String(Math.round(itemsSubtotal));
    setAmountOriginal(str);
    if (currency === "IDR") {
      setAmountIdrNet(str);
    }
  }

  function addItemRow() {
    setItems((prev) => [
      ...prev,
      {
        rowKey: `row-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        description: "",
        amount: "",
      },
    ]);
  }

  function updateItemRow(
    rowKey: string,
    field: "description" | "amount",
    value: string
  ) {
    setItems((prev) =>
      prev.map((row) =>
        row.rowKey === rowKey ? { ...row, [field]: value } : row
      )
    );
  }

  function removeItemRow(rowKey: string) {
    setItems((prev) => prev.filter((row) => row.rowKey !== rowKey));
  }

  return (
    <form ref={formRef} action={formAction} className="space-y-4 text-xs">
      <input type="hidden" name="projectId" value={projectId} />
      <input type="hidden" name="slug" value={slug} />
      {mode === "edit" && invoice && (
        <input type="hidden" name="invoiceId" value={invoice.id} />
      )}
      <input type="hidden" name="type" value={invoiceType} />
      <input type="hidden" name="itemsJson" value={itemsJson} />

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

      {/* Identitas & Keterangan Utama */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
            Nomor Invoice {mode === "create" ? "(Opsional / Manual)" : "*"}
          </label>
          <input
            name="invoiceNumber"
            required={mode === "edit"}
            defaultValue={invoice?.invoiceNumber ?? ""}
            placeholder="Kosongkan untuk otomatis, mis. INV/2026/12/001"
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
            Judul / Perihal Tagihan (Manual)
          </label>
          <input
            name="title"
            defaultValue={invoice?.title ?? ""}
            placeholder={`Default: ${projectTitle}`}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
          />
        </div>
      </div>

      {/* Label Termin / Jenis Tagihan Bebas + Preset Cepat */}
      <div>
        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
          Label Termin / Jenis Tagihan (Ketik Bebas)
        </label>
        <input
          name="typeLabel"
          value={typeLabel}
          onChange={(e) => handleTypeLabelChange(e.target.value)}
          placeholder="Contoh: DP 50%, Termin 1 Desain, Add-on SEO, Biaya Revisi..."
          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
        />
        <div className="flex flex-wrap gap-1.5 mt-1.5">
          {INVOICE_TYPE_PRESETS.filter((p) => p.type !== "custom").map(
            (preset) => {
              const active =
                typeLabel.trim().toLowerCase() === preset.label.toLowerCase();
              return (
                <button
                  key={preset.type}
                  type="button"
                  onClick={() => handleSelectPreset(preset.type, preset.label)}
                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border transition cursor-pointer ${
                    active
                      ? "bg-[#0b4fb8] text-white border-[#0b4fb8]"
                      : "bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200"
                  }`}
                >
                  {preset.label}
                </button>
              );
            }
          )}
        </div>
      </div>

      {/* Deskripsi / Uraian Bebas */}
      <div>
        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
          Keterangan / Deskripsi Tagihan (Manual)
        </label>
        <textarea
          name="description"
          rows={2}
          defaultValue={invoice?.description ?? ""}
          placeholder="Tulis rincian pekerjaan, periode layanan, atau keterangan apa saja yang tampil di invoice..."
          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs resize-y"
        />
      </div>

      {/* Rincian Item Opsional */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold text-slate-700">
              Rincian Item Tagihan (Opsional)
            </div>
            <div className="text-[10px] text-slate-500">
              Tambahkan beberapa baris rincian pekerjaan &amp; nominalnya jika
              ingin tampil di halaman invoice klien.
            </div>
          </div>
          <button
            type="button"
            onClick={addItemRow}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700 cursor-pointer"
          >
            <ListPlus className="h-3.5 w-3.5 text-[#0b4fb8]" />
            <span>Tambah Baris</span>
          </button>
        </div>

        {items.length > 0 && (
          <div className="space-y-2">
            {items.map((row, index) => (
              <div
                key={row.rowKey}
                className="grid grid-cols-1 sm:grid-cols-[1fr_150px_auto] gap-2 items-center"
              >
                <input
                  type="text"
                  value={row.description}
                  onChange={(e) =>
                    updateItemRow(row.rowKey, "description", e.target.value)
                  }
                  placeholder={`Item #${index + 1} — mis. Desain Landing Page / Setup Domain`}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                />
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={row.amount}
                  onChange={(e) =>
                    updateItemRow(row.rowKey, "amount", e.target.value)
                  }
                  placeholder={`Nominal (${currency})`}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() => removeItemRow(row.rowKey)}
                  className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer justify-self-end"
                  title="Hapus baris"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}

            {itemsSubtotal > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-slate-200 text-[11px]">
                <span className="text-slate-600">
                  Total Rincian:{" "}
                  <strong className="text-slate-900">
                    {formatCurrency(itemsSubtotal, currency)}
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={handleApplySubtotal}
                  className="inline-flex items-center gap-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-[#0b4fb8] font-semibold px-2.5 py-1 cursor-pointer"
                >
                  <Calculator className="h-3 w-3" />
                  <span>Gunakan sebagai Nominal Tagihan</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Nominal, Mata Uang, Diskon & Status */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
            Mata Uang
          </label>
          <select
            name="currency"
            value={currency}
            onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
          >
            <option value="IDR">IDR</option>
            <option value="USD">USD</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
            Nominal Tagihan ({currency}) *
          </label>
          <input
            name="amountOriginal"
            type="number"
            required
            min={1}
            step="any"
            value={amountOriginal}
            onChange={(e) => handleAmountOriginalChange(e.target.value)}
            placeholder={currency === "USD" ? "150" : "990000"}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
            Nominal Cair IDR (untuk Split) *
          </label>
          <input
            name="amountIdrNet"
            type="number"
            required
            min={1}
            value={amountIdrNet}
            onChange={(e) => {
              setNetEditedManually(true);
              setAmountIdrNet(e.target.value);
            }}
            placeholder="990000"
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
            Keterangan Promo / Diskon
          </label>
          <input
            name="discountLabel"
            defaultValue={invoice?.discountLabel ?? ""}
            placeholder="Contoh: Diskon Early Bird 10%"
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
            Nominal Diskon (IDR, Opsional)
          </label>
          <input
            name="discountIdr"
            type="number"
            min={0}
            defaultValue={invoice?.discountIdr ?? 0}
            placeholder="0"
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
            Jatuh Tempo
          </label>
          <input
            name="dueDate"
            type="date"
            defaultValue={invoice?.dueDate ?? ""}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
          />
        </div>
      </div>

      {/* Metode Bayar, Status, Instruksi & Catatan */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
            Metode Bayar (Manual)
          </label>
          <input
            name="paymentMethod"
            defaultValue={invoice?.paymentMethod ?? defaultPaymentMethod}
            placeholder="Contoh: Transfer BCA / QRIS / Wise Transfer"
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
            Status Invoice
          </label>
          <select
            name="status"
            defaultValue={invoice?.status ?? "unpaid"}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
          >
            <option value="unpaid">Unpaid (Menunggu Pembayaran)</option>
            {(canVerify || invoice?.status === "paid") && (
              <option value="paid">Paid (Lunas)</option>
            )}
            <option value="overdue">Overdue (Jatuh Tempo)</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
            Instruksi Pembayaran / Info Rekening (Manual)
          </label>
          <textarea
            name="paymentInstructions"
            rows={2}
            defaultValue={invoice?.paymentInstructions ?? ""}
            placeholder="Contoh: Transfer ke BCA 1234567890 a.n. ajemedia services, lalu kirim bukti via WA."
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs resize-y"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
            Catatan Tambahan untuk Klien (Manual)
          </label>
          <textarea
            name="notes"
            rows={2}
            defaultValue={invoice?.notes ?? ""}
            placeholder="Contoh: Revisi maksimal 2x, domain & hosting aktif 1 tahun."
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs resize-y"
          />
        </div>
      </div>

      <div className="flex justify-end pt-1">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#0b4fb8] hover:bg-[#072d6b] text-white text-xs font-bold px-4 py-2 cursor-pointer disabled:opacity-60"
        >
          {mode === "create" ? (
            <Plus className="h-3.5 w-3.5" />
          ) : (
            <Save className="h-3.5 w-3.5" />
          )}
          <span>
            {pending
              ? "Menyimpan..."
              : mode === "create"
                ? "Buat Invoice"
                : "Simpan Perubahan Invoice"}
          </span>
        </button>
      </div>
    </form>
  );
}

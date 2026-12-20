import type { InvoiceLineItem, InvoiceType } from "@/types/crm";

export const INVOICE_TYPE_PRESETS: Array<{
  type: InvoiceType;
  label: string;
  publicLabel: string;
}> = [
  { type: "dp_50", label: "DP 50%", publicLabel: "Pembayaran DP 50%" },
  {
    type: "pelunasan_50",
    label: "Pelunasan 50%",
    publicLabel: "Pelunasan 50% (Sebelum Serah Terima)",
  },
  { type: "full_100", label: "Lunas 100%", publicLabel: "Pembayaran Penuh 100%" },
  {
    type: "retainer",
    label: "Retainer Bulanan",
    publicLabel: "Tagihan Layanan Bulanan",
  },
  {
    type: "passthrough",
    label: "Pass-Through Domain/Hosting",
    publicLabel: "Tagihan Domain / Hosting",
  },
  { type: "custom", label: "Keterangan Manual", publicLabel: "Tagihan Proyek" },
];

export const VALID_INVOICE_TYPES = new Set<InvoiceType>(
  INVOICE_TYPE_PRESETS.map((p) => p.type)
);

export function normalizeInvoiceType(raw: string | null | undefined): InvoiceType {
  const val = String(raw ?? "").trim() as InvoiceType;
  return VALID_INVOICE_TYPES.has(val) ? val : "custom";
}

export function resolveInvoiceTypeLabel(
  type: string,
  customLabel?: string | null,
  mode: "internal" | "public" = "internal"
): string {
  const trimmed = String(customLabel ?? "").trim();
  if (trimmed) return trimmed;
  const preset = INVOICE_TYPE_PRESETS.find((p) => p.type === type);
  if (preset) {
    return mode === "public" ? preset.publicLabel : preset.label;
  }
  return type || "Tagihan";
}

export function sanitizeInvoiceItems(raw: unknown): InvoiceLineItem[] {
  let list: unknown = raw;
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    try {
      list = JSON.parse(trimmed);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(list)) return [];

  const result: InvoiceLineItem[] = [];
  for (const entry of list) {
    if (!entry || typeof entry !== "object") continue;
    const obj = entry as Record<string, unknown>;
    const description = String(obj.description ?? "").trim();
    if (!description) continue;
    const rawAmount = obj.amount;
    let amount: number | null = null;
    if (
      rawAmount !== null &&
      rawAmount !== undefined &&
      String(rawAmount).trim() !== ""
    ) {
      const parsed = Number(rawAmount);
      if (Number.isFinite(parsed) && parsed > 0) {
        amount = parsed;
      }
    }
    result.push({ description, amount });
  }
  return result;
}

export function calculateItemsSubtotal(items: InvoiceLineItem[]): number {
  return items.reduce((sum, item) => {
    if (item.amount !== null && Number.isFinite(item.amount) && item.amount > 0) {
      return sum + item.amount;
    }
    return sum;
  }, 0);
}

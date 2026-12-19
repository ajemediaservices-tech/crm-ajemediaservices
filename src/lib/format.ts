export function formatIdr(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(safe);
}

export function formatCurrency(amount: number, currency: "IDR" | "USD"): string {
  if (currency === "USD") {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(amount);
  }
  return formatIdr(amount);
}

export function formatDateId(value: string | null | undefined): string {
  if (!value) return "—";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function createShortCode(prefix = "ajm"): string {
  const randomPart = Math.random().toString(36).slice(2, 7);
  return `${prefix}-${randomPart}`;
}

export function isUuid(value: string | null | undefined): value is string {
  if (!value) return false;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    value
  );
}

/**
 * Menghasilkan nomor urut unik yang aman meskipun data sebelumnya dihapus.
 */
export function nextUniqueDocNumber(
  prefix: string,
  existingNumbers: string[]
): string {
  let maxSeq = 0;
  for (const num of existingNumbers) {
    const match = num.match(/\/(\d{3,})(?:-|$)/);
    if (match) {
      const seq = Number(match[1]);
      if (Number.isFinite(seq) && seq > maxSeq) {
        maxSeq = seq;
      }
    }
  }
  const nextSeq = String(maxSeq + 1).padStart(3, "0");
  const suffix = Math.random().toString(36).slice(2, 5).toUpperCase();
  return `${prefix}/${nextSeq}-${suffix}`;
}

export function buildWhatsappLink(phone: string, message: string): string {
  const digits = phone.replace(/[^0-9]/g, "");
  const normalized = digits.startsWith("0")
    ? `62${digits.slice(1)}`
    : digits.startsWith("62")
      ? digits
      : `62${digits}`;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

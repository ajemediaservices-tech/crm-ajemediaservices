import { notFound } from "next/navigation";
import { CheckCircle2, Clock, MessageCircle, Rocket } from "lucide-react";
import { getDemoStore } from "@/lib/data/crm-repository";
import {
  buildWhatsappLink,
  formatCurrency,
  formatDateId,
  formatIdr,
} from "@/lib/format";
import {
  resolveInvoiceTypeLabel,
  sanitizeInvoiceItems,
} from "@/lib/invoice-helpers";
import {
  createServerSupabaseClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";
import type { InvoiceLineItem } from "@/types/crm";

export const dynamic = "force-dynamic";

interface PublicInvoiceView {
  invoiceNumber: string;
  shortCode: string;
  type: string;
  typeLabel: string;
  title: string;
  description: string;
  items: InvoiceLineItem[];
  currency: "IDR" | "USD";
  amountOriginal: number;
  amountIdrNet: number;
  discountLabel: string;
  discountIdr: number;
  status: "unpaid" | "paid" | "overdue";
  dueDate: string | null;
  paidAt: string | null;
  paymentMethod: string;
  paymentInstructions: string;
  notes: string;
  projectTitle: string;
  packageName: string;
  clientName: string;
  clientPic: string;
}

async function fetchPublicInvoice(
  shortCode: string
): Promise<PublicInvoiceView | null> {
  if (!isSupabaseServerConfigured()) {
    const store = getDemoStore();
    const inv = store.invoices.find((i) => i.shortCode === shortCode);
    if (!inv) return null;
    const project = store.projects.find((p) => p.id === inv.projectId);
    const client = project
      ? store.clients.find((c) => c.id === project.clientId)
      : null;

    return {
      invoiceNumber: inv.invoiceNumber,
      shortCode: inv.shortCode,
      type: inv.type,
      typeLabel: inv.typeLabel ?? "",
      title: inv.title ?? "",
      description: inv.description ?? "",
      items: sanitizeInvoiceItems(inv.items),
      currency: inv.currency,
      amountOriginal: inv.amountOriginal,
      amountIdrNet: inv.amountIdrNet,
      discountLabel: inv.discountLabel ?? "",
      discountIdr: inv.discountIdr ?? 0,
      status: inv.status,
      dueDate: inv.dueDate,
      paidAt: inv.paidAt,
      paymentMethod: inv.paymentMethod ?? "",
      paymentInstructions: inv.paymentInstructions ?? "",
      notes: inv.notes ?? "",
      projectTitle: project?.title ?? "Layanan Digital ajemedia",
      packageName: project?.packageName ?? "",
      clientName: client?.name ?? "Klien ajemedia",
      clientPic: client?.picName ?? "",
    };
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.rpc("get_public_invoice", {
    p_short_code: shortCode,
  });

  if (error || !data || data.length === 0) return null;
  const row = data[0];
  return {
    invoiceNumber: row.invoice_number,
    shortCode: row.short_code,
    type: row.type,
    typeLabel: row.type_label ?? "",
    title: row.title ?? "",
    description: row.description ?? "",
    items: sanitizeInvoiceItems(row.items),
    currency: row.currency,
    amountOriginal: Number(row.amount_original),
    amountIdrNet: Number(row.amount_idr_net),
    discountLabel: row.discount_label ?? "",
    discountIdr: Number(row.discount_idr ?? 0),
    status: row.status,
    dueDate: row.due_date,
    paidAt: row.paid_at,
    paymentMethod: row.payment_method ?? "",
    paymentInstructions: row.payment_instructions ?? "",
    notes: row.notes ?? "",
    projectTitle: row.project_title,
    packageName: row.package_name,
    clientName: row.client_name,
    clientPic: row.client_pic,
  };
}

export default async function PublicInvoicePage({
  params,
}: {
  params: Promise<{ shortCode: string }>;
}) {
  const { shortCode } = await params;
  const invoice = await fetchPublicInvoice(shortCode);

  if (!invoice) {
    notFound();
  }

  const displayTitle = invoice.title.trim() || invoice.projectTitle;
  const displayTypeLabel = resolveInvoiceTypeLabel(
    invoice.type,
    invoice.typeLabel,
    "public"
  );

  const waConfirmLink = buildWhatsappLink(
    "0851-1731-3583",
    `Halo tim ajemedia services, saya ingin konfirmasi pembayaran invoice ${invoice.invoiceNumber} (${invoice.clientName}).`
  );

  return (
    <div className="min-h-screen bg-[#f4f7fc] py-10 px-4">
      <div className="max-w-xl mx-auto rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-[#072d6b] to-[#0b4fb8] text-white p-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <Rocket className="h-5 w-5 text-amber-300" />
            </div>
            <div>
              <div className="text-lg font-extrabold leading-none">ajemedia</div>
              <div className="text-[10px] tracking-[0.22em] text-blue-200 uppercase mt-1">
                SERVICES · INVOICE
              </div>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full shrink-0 ${
              invoice.status === "paid"
                ? "bg-emerald-400 text-slate-900"
                : invoice.status === "overdue"
                  ? "bg-red-400 text-slate-900"
                  : "bg-amber-300 text-slate-900"
            }`}
          >
            {invoice.status === "paid" ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>LUNAS</span>
              </>
            ) : invoice.status === "overdue" ? (
              <>
                <Clock className="h-3.5 w-3.5" />
                <span>JATUH TEMPO</span>
              </>
            ) : (
              <>
                <Clock className="h-3.5 w-3.5" />
                <span>MENUNGGU PEMBAYARAN</span>
              </>
            )}
          </span>
        </div>

        <div className="p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:justify-between gap-2 border-b border-slate-100 pb-4">
            <div>
              <div className="text-xs text-slate-500">Ditagihkan Kepada</div>
              <div className="text-base font-extrabold text-slate-900">
                {invoice.clientName}
              </div>
              {invoice.clientPic && (
                <div className="text-xs text-slate-500">
                  PIC: {invoice.clientPic}
                </div>
              )}
            </div>
            <div className="sm:text-right">
              <div className="text-xs text-slate-500">Nomor Invoice</div>
              <div className="text-sm font-bold text-slate-900">
                {invoice.invoiceNumber}
              </div>
              <div className="text-xs text-slate-500">
                Jatuh Tempo: {formatDateId(invoice.dueDate)}
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2.5 text-sm">
            <div className="flex justify-between gap-3">
              <span className="text-slate-600 shrink-0">Perihal</span>
              <span className="font-bold text-slate-900 text-right">
                {displayTitle}
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-slate-600 shrink-0">Termin / Jenis</span>
              <span className="font-semibold text-slate-800 text-right">
                {displayTypeLabel}
              </span>
            </div>
            {invoice.paymentMethod && (
              <div className="flex justify-between gap-3">
                <span className="text-slate-600 shrink-0">Metode Bayar</span>
                <span className="font-semibold text-slate-800 text-right">
                  {invoice.paymentMethod}
                </span>
              </div>
            )}

            {invoice.description && (
              <div className="border-t border-slate-200 pt-2.5 space-y-1">
                <div className="text-xs font-semibold text-slate-500">
                  Keterangan
                </div>
                <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">
                  {invoice.description}
                </p>
              </div>
            )}

            {invoice.items.length > 0 && (
              <div className="border-t border-slate-200 pt-2.5 space-y-1.5">
                <div className="text-xs font-semibold text-slate-500">
                  Rincian Tagihan
                </div>
                <ul className="space-y-1.5 text-xs">
                  {invoice.items.map((item, idx) => (
                    <li
                      key={`pub-item-${idx}`}
                      className="flex items-start justify-between gap-3 text-slate-700"
                    >
                      <span>• {item.description}</span>
                      {item.amount !== null && item.amount > 0 && (
                        <span className="font-semibold text-slate-900 shrink-0">
                          {formatCurrency(item.amount, invoice.currency)}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {(invoice.discountLabel || invoice.discountIdr > 0) && (
              <div className="border-t border-slate-200 pt-2.5 flex justify-between gap-3 text-xs text-emerald-700">
                <span>{invoice.discountLabel || "Diskon / Promo"}</span>
                {invoice.discountIdr > 0 && (
                  <span className="font-semibold shrink-0">
                    - {formatIdr(invoice.discountIdr)}
                  </span>
                )}
              </div>
            )}

            <div className="border-t border-slate-200 pt-3 flex items-center justify-between gap-2">
              <span className="font-bold text-slate-800">Total Tagihan</span>
              <span className="text-xl font-extrabold text-[#0b4fb8]">
                {formatCurrency(invoice.amountOriginal, invoice.currency)}
              </span>
            </div>
            {invoice.currency === "USD" && (
              <div className="text-right text-xs text-slate-500">
                Estimasi tercatat: {formatIdr(invoice.amountIdrNet)}
              </div>
            )}
          </div>

          {invoice.notes && (
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-1">
              <div className="text-xs font-bold text-slate-700">Catatan</div>
              <p className="text-xs text-slate-600 whitespace-pre-line leading-relaxed">
                {invoice.notes}
              </p>
            </div>
          )}

          {invoice.status === "paid" ? (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-xs text-emerald-800">
              Pembayaran telah diverifikasi pada{" "}
              <strong>{formatDateId(invoice.paidAt)}</strong>. Terima kasih
              telah mempercayakan proyek Anda kepada ajemedia services.
            </div>
          ) : (
            <div className="space-y-3">
              <div className="rounded-xl bg-blue-50 border border-blue-200 p-4 text-xs text-slate-700 whitespace-pre-line leading-relaxed">
                {invoice.paymentInstructions ? (
                  invoice.paymentInstructions
                ) : (
                  <>
                    Setelah melakukan pembayaran
                    {invoice.paymentMethod ? (
                      <>
                        {" "}
                        via <strong>{invoice.paymentMethod}</strong>
                      </>
                    ) : null}
                    , mohon kirimkan bukti transfer melalui tombol WhatsApp di
                    bawah agar tim administrasi segera memproses proyek Anda.
                  </>
                )}
              </div>
              <a
                href={waConfirmLink}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold py-3 transition"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Konfirmasi Pembayaran via WhatsApp</span>
              </a>
            </div>
          )}

          <p className="text-[11px] text-center text-slate-400">
            ajemedia services · Semarang, Indonesia · ajemediaservices.com
          </p>
        </div>
      </div>
    </div>
  );
}

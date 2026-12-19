import type { Invoice, PassthroughCost, Project } from "@/types/crm";

export interface ProjectFinancialBreakdown {
  projectId: string;
  projectTitle: string;
  totalContractIdr: number;
  totalCashInIdr: number;
  unpaidAmountIdr: number;
  totalPassthroughIdr: number;
  grossRevenueIdr: number; // Dana Kotor (Cash-In - Pass-Through)
  isFullyPaid: boolean;
  settlementLabel: "Lunas Penuh (Siap Dibagi)" | "Tertahan (Belum Lunas)" | "Belum Ada Pembayaran";
  opex20Idr: number;
  netDistributable80Idr: number;
  ryanShareIdr: number;
  romiShareIdr: number;
  fajarShareIdr: number;
}

export interface CompanyRevenueSummary {
  totalCashInAllIdr: number;
  pendingCashInIdr: number;
  totalUnpaidReceivableIdr: number;
  settledCashInIdr: number;
  settledPassthroughIdr: number;
  settledGrossRevenueIdr: number;
  settledOpex20Idr: number;
  settledNet80Idr: number;
  totalRyanIdr: number;
  totalRomiIdr: number;
  totalFajarIdr: number;
  projectBreakdowns: ProjectFinancialBreakdown[];
}

/**
 * Menghitung status pelunasan dan pembagian gaji per proyek sesuai aturan ajemedia:
 * 1. Komisi proyek baru dibagi setelah proyek LUNAS PENUH (100% PAID).
 * 2. Dana Kotor = Total Uang Masuk (Paid Invoices) - Biaya Pass-Through (Domain/Hosting/Fee).
 * 3. Potongan Operasional = 20% dari Dana Kotor.
 * 4. Dana Bersih = 80% dari Dana Kotor, dibagi rata menjadi 3 (Ryan, Romi, Fajar).
 */
export function calculateProjectSplit(
  project: Project,
  projectInvoices: Invoice[],
  projectPassthroughs: PassthroughCost[]
): ProjectFinancialBreakdown {
  const paidInvoices = projectInvoices.filter((inv) => inv.status === "paid");
  const unpaidInvoices = projectInvoices.filter((inv) => inv.status !== "paid");

  const totalCashInIdr = paidInvoices.reduce(
    (sum, inv) => sum + Math.max(0, Math.round(inv.amountIdrNet)),
    0
  );

  const unpaidAmountIdr = unpaidInvoices.reduce(
    (sum, inv) => sum + Math.max(0, Math.round(inv.amountIdrNet)),
    0
  );

  const totalPassthroughIdr = projectPassthroughs.reduce(
    (sum, cost) => sum + Math.max(0, Math.round(cost.amountIdr)),
    0
  );

  const hasInvoices = projectInvoices.length > 0;
  // Lunas penuh jika ada minimal 1 invoice PAID, tidak ada invoice unpaid/overdue,
  // dan total pembayaran (jika kontrak IDR > 0) telah menutup nilai kontrak.
  const coversContract =
    project.contractValueIdr <= 0 || totalCashInIdr >= project.contractValueIdr;
  const isFullyPaid =
    hasInvoices &&
    paidInvoices.length > 0 &&
    unpaidInvoices.length === 0 &&
    coversContract;

  const grossRevenueIdr = Math.max(0, totalCashInIdr - totalPassthroughIdr);

  let settlementLabel: ProjectFinancialBreakdown["settlementLabel"] =
    "Belum Ada Pembayaran";
  if (isFullyPaid) {
    settlementLabel = "Lunas Penuh (Siap Dibagi)";
  } else if (totalCashInIdr > 0) {
    settlementLabel = "Tertahan (Belum Lunas)";
  }

  if (!isFullyPaid) {
    return {
      projectId: project.id,
      projectTitle: project.title,
      totalContractIdr: project.contractValueIdr,
      totalCashInIdr,
      unpaidAmountIdr:
        unpaidAmountIdr > 0
          ? unpaidAmountIdr
          : Math.max(0, project.contractValueIdr - totalCashInIdr),
      totalPassthroughIdr,
      grossRevenueIdr,
      isFullyPaid: false,
      settlementLabel,
      opex20Idr: 0,
      netDistributable80Idr: 0,
      ryanShareIdr: 0,
      romiShareIdr: 0,
      fajarShareIdr: 0,
    };
  }

  const opex20Idr = Math.round(grossRevenueIdr * 0.2);
  const netDistributable80Idr = grossRevenueIdr - opex20Idr;

  // Bagi 3 rata dengan rekonsiliasi sisa pembulatan rupiah agar total tepat 100%
  const baseShare = Math.floor(netDistributable80Idr / 3);
  const remainder = netDistributable80Idr - baseShare * 3;

  const ryanShareIdr = baseShare + (remainder >= 1 ? 1 : 0);
  const romiShareIdr = baseShare + (remainder >= 2 ? 1 : 0);
  const fajarShareIdr = baseShare;

  return {
    projectId: project.id,
    projectTitle: project.title,
    totalContractIdr: project.contractValueIdr,
    totalCashInIdr,
    unpaidAmountIdr: 0,
    totalPassthroughIdr,
    grossRevenueIdr,
    isFullyPaid: true,
    settlementLabel,
    opex20Idr,
    netDistributable80Idr,
    ryanShareIdr,
    romiShareIdr,
    fajarShareIdr,
  };
}

export function calculateCompanyRevenue(
  projects: Project[],
  invoices: Invoice[],
  passthroughCosts: PassthroughCost[]
): CompanyRevenueSummary {
  const projectBreakdowns = projects.map((project) =>
    calculateProjectSplit(
      project,
      invoices.filter((i) => i.projectId === project.id),
      passthroughCosts.filter((c) => c.projectId === project.id)
    )
  );

  let totalCashInAllIdr = 0;
  let pendingCashInIdr = 0;
  let totalUnpaidReceivableIdr = 0;
  let settledCashInIdr = 0;
  let settledPassthroughIdr = 0;
  let settledGrossRevenueIdr = 0;
  let settledOpex20Idr = 0;
  let settledNet80Idr = 0;
  let totalRyanIdr = 0;
  let totalRomiIdr = 0;
  let totalFajarIdr = 0;

  for (const row of projectBreakdowns) {
    totalCashInAllIdr += row.totalCashInIdr;
    totalUnpaidReceivableIdr += row.unpaidAmountIdr;

    if (row.isFullyPaid) {
      settledCashInIdr += row.totalCashInIdr;
      settledPassthroughIdr += row.totalPassthroughIdr;
      settledGrossRevenueIdr += row.grossRevenueIdr;
      settledOpex20Idr += row.opex20Idr;
      settledNet80Idr += row.netDistributable80Idr;
      totalRyanIdr += row.ryanShareIdr;
      totalRomiIdr += row.romiShareIdr;
      totalFajarIdr += row.fajarShareIdr;
    } else {
      pendingCashInIdr += row.totalCashInIdr;
    }
  }

  return {
    totalCashInAllIdr,
    pendingCashInIdr,
    totalUnpaidReceivableIdr,
    settledCashInIdr,
    settledPassthroughIdr,
    settledGrossRevenueIdr,
    settledOpex20Idr,
    settledNet80Idr,
    totalRyanIdr,
    totalRomiIdr,
    totalFajarIdr,
    projectBreakdowns,
  };
}

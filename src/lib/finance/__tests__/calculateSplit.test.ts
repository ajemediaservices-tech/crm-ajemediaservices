import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  calculateCompanyRevenue,
  calculateProjectSplit,
} from "../calculateSplit.ts";
import type { Invoice, PassthroughCost, Project } from "../../../types/crm.ts";

const makeProject = (overrides: Partial<Project> = {}): Project => ({
  id: "proj-1",
  clientId: "client-1",
  title: "Company Profile Siap Online",
  packageName: "Company Profile + .com + Hosting Medium",
  category: "Paket Siap Online",
  stage: "qa_launch",
  currency: "IDR",
  contractValueIdr: 2149000,
  revisionUsed: 1,
  revisionMax: 2,
  leadPicId: "u-fajar",
  dueDate: "2026-12-28",
  createdAt: "2026-12-10T00:00:00Z",
  ...overrides,
});

const makeInvoice = (overrides: Partial<Invoice> = {}): Invoice => ({
  id: "inv-1",
  projectId: "proj-1",
  invoiceNumber: "INV/2026/12/001",
  shortCode: "ajm-001",
  type: "full_100",
  currency: "IDR",
  amountOriginal: 2149000,
  amountIdrNet: 2149000,
  discountLabel: "",
  discountIdr: 0,
  status: "paid",
  dueDate: "2026-12-12",
  paidAt: "2026-12-12T08:00:00Z",
  paymentMethod: "Transfer Bank IDR",
  verifiedBy: "u-romi",
  createdAt: "2026-12-10T00:00:00Z",
  ...overrides,
});

describe("calculateProjectSplit", () => {
  it("memotong pass-through, mengambil 20% OPEX, dan membagi 80% rata menjadi 3 saat proyek lunas penuh", () => {
    const project = makeProject({ contractValueIdr: 2149000 });
    const invoices = [makeInvoice({ amountIdrNet: 2149000, status: "paid" })];
    const passthroughs: PassthroughCost[] = [
      {
        id: "pt-1",
        projectId: "proj-1",
        description: "Domain .com + Hosting Medium 1 Tahun",
        category: "Domain & Hosting",
        amountIdr: 450000,
        recordedBy: "u-romi",
        incurredAt: "2026-12-11",
      },
    ];

    const res = calculateProjectSplit(project, invoices, passthroughs);

    assert.equal(res.isFullyPaid, true);
    assert.equal(res.totalCashInIdr, 2149000);
    assert.equal(res.totalPassthroughIdr, 450000);
    assert.equal(res.grossRevenueIdr, 1699000);
    assert.equal(res.opex20Idr, 339800);
    assert.equal(res.netDistributable80Idr, 1359200);
    assert.equal(
      res.ryanShareIdr + res.romiShareIdr + res.fajarShareIdr,
      res.netDistributable80Idr
    );
    assert.equal(res.ryanShareIdr, 453067);
    assert.equal(res.romiShareIdr, 453067);
    assert.equal(res.fajarShareIdr, 453066);
  });

  it("menahan pembagian gaji ketika proyek baru membayar DP 50%", () => {
    const project = makeProject({
      id: "proj-dp",
      contractValueIdr: 2490000,
    });
    const invoices = [
      makeInvoice({
        id: "inv-dp",
        projectId: "proj-dp",
        type: "dp_50",
        amountIdrNet: 1245000,
        status: "paid",
      }),
      makeInvoice({
        id: "inv-pelunasan",
        projectId: "proj-dp",
        type: "pelunasan_50",
        amountIdrNet: 1245000,
        status: "unpaid",
        paidAt: null,
      }),
    ];

    const res = calculateProjectSplit(project, invoices, []);

    assert.equal(res.isFullyPaid, false);
    assert.equal(res.settlementLabel, "Tertahan (Belum Lunas)");
    assert.equal(res.totalCashInIdr, 1245000);
    assert.equal(res.unpaidAmountIdr, 1245000);
    assert.equal(res.opex20Idr, 0);
    assert.equal(res.netDistributable80Idr, 0);
    assert.equal(res.ryanShareIdr, 0);
    assert.equal(res.romiShareIdr, 0);
    assert.equal(res.fajarShareIdr, 0);
  });

  it("menghitung agregat perusahaan antara proyek lunas dan DP tertahan dengan akurat", () => {
    const p1 = makeProject({ id: "p1", contractValueIdr: 1000000 });
    const p2 = makeProject({ id: "p2", contractValueIdr: 2000000 });

    const invoices = [
      makeInvoice({ id: "i1", projectId: "p1", amountIdrNet: 1000000, status: "paid" }),
      makeInvoice({ id: "i2", projectId: "p2", type: "dp_50", amountIdrNet: 1000000, status: "paid" }),
      makeInvoice({ id: "i3", projectId: "p2", type: "pelunasan_50", amountIdrNet: 1000000, status: "unpaid" }),
    ];

    const summary = calculateCompanyRevenue([p1, p2], invoices, []);

    assert.equal(summary.totalCashInAllIdr, 2000000);
    assert.equal(summary.settledCashInIdr, 1000000);
    assert.equal(summary.pendingCashInIdr, 1000000);
    assert.equal(summary.totalUnpaidReceivableIdr, 1000000);
    assert.equal(summary.settledOpex20Idr, 200000);
    assert.equal(summary.settledNet80Idr, 800000);
    assert.equal(
      summary.totalRyanIdr + summary.totalRomiIdr + summary.totalFajarIdr,
      800000
    );
  });
});

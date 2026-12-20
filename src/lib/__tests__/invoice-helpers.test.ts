import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  calculateItemsSubtotal,
  normalizeInvoiceType,
  resolveInvoiceTypeLabel,
  sanitizeInvoiceItems,
} from "../invoice-helpers.ts";

describe("invoice-helpers", () => {
  it("prioritizes manual typeLabel over preset labels", () => {
    assert.equal(
      resolveInvoiceTypeLabel("dp_50", "Termin 1 - Riset & Desain", "internal"),
      "Termin 1 - Riset & Desain"
    );
    assert.equal(
      resolveInvoiceTypeLabel("custom", "Biaya Add-on SEO", "public"),
      "Biaya Add-on SEO"
    );
  });

  it("falls back to preset labels when custom label is empty", () => {
    assert.equal(resolveInvoiceTypeLabel("dp_50", "", "internal"), "DP 50%");
    assert.equal(
      resolveInvoiceTypeLabel("dp_50", "   ", "public"),
      "Pembayaran DP 50%"
    );
    assert.equal(
      resolveInvoiceTypeLabel("custom", "", "public"),
      "Tagihan Proyek"
    );
  });

  it("normalizes unknown invoice types to custom", () => {
    assert.equal(normalizeInvoiceType("dp_50"), "dp_50");
    assert.equal(normalizeInvoiceType("custom"), "custom");
    assert.equal(normalizeInvoiceType("termin_bebas"), "custom");
  });

  it("sanitizes line items JSON and computes subtotal accurately", () => {
    const raw = JSON.stringify([
      { description: "  Desain Landing Page  ", amount: "1500000" },
      { description: "Setup Domain & Email", amount: null },
      { description: "   ", amount: 500000 },
      { description: "Optimasi SEO On-Page", amount: 350000 },
      { description: "Item negatif", amount: -100 },
    ]);

    const items = sanitizeInvoiceItems(raw);
    assert.deepEqual(items, [
      { description: "Desain Landing Page", amount: 1500000 },
      { description: "Setup Domain & Email", amount: null },
      { description: "Optimasi SEO On-Page", amount: 350000 },
      { description: "Item negatif", amount: null },
    ]);
    assert.equal(calculateItemsSubtotal(items), 1850000);
  });

  it("returns empty array for invalid JSON", () => {
    assert.deepEqual(sanitizeInvoiceItems("{invalid"), []);
    assert.deepEqual(sanitizeInvoiceItems(null), []);
  });
});

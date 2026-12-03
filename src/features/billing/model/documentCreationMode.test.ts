import { describe, expect, it } from "vitest";
import {
  planBillingReportDocument,
  resolveBillingDocumentMode,
  validateGeneratedDocument,
} from "./documentCreationMode";
import type { BillingReport } from "./reports";

const NOW = "2026-10-21T10:00:00.000Z";
const report = (overrides: Partial<BillingReport> = {}): BillingReport => ({
  id: "br-1",
  billId: "BR-1",
  customerName: "Buyer",
  generatedOn: "2026-10-01",
  fees: ["Usage"],
  contractNumber: "C-1",
  buyerId: "buyer-1",
  billingCycleStart: "2026-10-01",
  billingCycleEnd: "2026-10-31",
  billingCycleDuration: "1 month",
  status: "Draft",
  netPayable: 120,
  currency: "INR",
  ...overrides,
});

describe("BR document policy", () => {
  it("defaults older companies to finalized and supports explicit overrides and reset", () => {
    expect(resolveBillingDocumentMode()).toEqual({ mode: "finalized", source: "company" });
    expect(resolveBillingDocumentMode("draft", "finalized")).toEqual({
      mode: "finalized",
      source: "contract",
    });
    expect(resolveBillingDocumentMode("finalized", "draft")).toEqual({
      mode: "draft",
      source: "contract",
    });
    expect(resolveBillingDocumentMode("draft", null)).toEqual({ mode: "draft", source: "company" });
  });

  it("resolves mixed contract selections independently", () => {
    expect(
      [null, "draft", "finalized"].map(
        (override) =>
          resolveBillingDocumentMode("finalized", override as "draft" | "finalized" | null).mode,
      ),
    ).toEqual(["finalized", "draft", "finalized"]);
  });
});

describe("BR document planning", () => {
  it("uses an explicit document date without changing identity, values or the audit instant", () => {
    const original = planBillingReportDocument(report(), "draft", NOW);
    const selected = planBillingReportDocument(report(), "draft", NOW, "2024-02-29");
    expect(selected.invoice?.date).toBe("2024-02-29");
    expect(selected.document).toEqual(original.document);
    expect(selected.invoice?.invAmt).toBe(original.invoice?.invAmt);
    expect(planBillingReportDocument(report(), "draft", NOW).invoice?.date).toBe("2026-10-21");
    expect(
      planBillingReportDocument(report({ netPayable: -120 }), "draft", NOW, "2025-07-01").creditNote
        ?.date,
    ).toBe("2025-07-01");
  });

  it.each(["", "2025-02-29", "2026-04-31", "2026-13-01", "01/07/2025", "2025-07-01T00:00:00Z"])(
    "rejects invalid document date %s before creating a document",
    (date) => {
      expect(() => planBillingReportDocument(report(), "draft", NOW, date)).toThrow(
        "Choose a valid document date",
      );
    },
  );

  it("keeps stable identities across retries and modes without collisions for punctuation", () => {
    const first = planBillingReportDocument(report(), "draft", NOW);
    expect(planBillingReportDocument(report(), "finalized", NOW).document.id).toBe(
      first.document.id,
    );
    expect(planBillingReportDocument(report(), "draft", NOW)).toEqual(first);
    expect(
      planBillingReportDocument(report({ id: "br/1" }), "draft", NOW).document.number,
    ).not.toBe(first.document.number);
  });

  it("preserves frozen pricing without mutating the report or using sample document data", () => {
    const input = report({
      lineSnapshots: [
        {
          id: "line",
          feeName: "Frozen rate",
          preTaxAmount: 110,
          discountAmount: 10,
          taxAmount: 20,
          netAmount: 120,
          description: "Actual usage",
          currency: "INR",
        },
      ],
    });
    const before = structuredClone(input);
    const invoice = planBillingReportDocument(input, "draft", NOW).invoice!;
    expect(invoice.invoiceStatus).toBe("Draft");
    expect(invoice.docData?.lineItems?.[0]).toMatchObject({
      name: "Frozen rate",
      grossAmount: 110,
      discount: 10,
      taxableAmount: 100,
      description: "Actual usage",
    });
    expect(invoice.docData?.netPayable).toBe(120);
    expect(invoice.docData?.bankDetails?.lines).toEqual([]);
    expect(invoice.docData?.seller.name).toBe("");
    expect(input).toEqual(before);
  });

  it("uses one true aggregate total for legacy reports without inventing per-fee pricing", () => {
    const invoice = planBillingReportDocument(
      report({ fees: ["Platform", "Usage"] }),
      "finalized",
      NOW,
    ).invoice!;
    expect(invoice.docData?.lineItems).toHaveLength(1);
    expect(invoice.docData?.lineItems?.[0]).toMatchObject({
      name: "Platform, Usage",
      grossAmount: 120,
    });
  });

  it("holds accounting for unclassified snapshot tax without inventing GST components", () => {
    for (const netPayable of [120, -120]) {
      const sign = netPayable < 0 ? -1 : 1;
      const output = planBillingReportDocument(
        report({
          netPayable,
          lineSnapshots: [
            {
              id: "line",
              feeName: "Taxed fee",
              preTaxAmount: 100 * sign,
              taxAmount: 20 * sign,
              netAmount: netPayable,
            },
          ],
        }),
        "finalized",
        NOW,
      );
      const document = output.invoice ?? output.creditNote!;
      expect(document.accountingHoldReason).toContain("Tax components are unavailable");
      expect(document.docData!.taxBreakdown).toEqual([{ label: "Tax", value: 20 }]);
    }
    expect(
      planBillingReportDocument(
        report({
          lineSnapshots: [
            { id: "line", feeName: "Untaxed fee", preTaxAmount: 120, taxAmount: 0, netAmount: 120 },
          ],
        }),
        "finalized",
        NOW,
      ).invoice!.accountingHoldReason,
    ).toBeUndefined();
    expect(
      planBillingReportDocument(report(), "finalized", NOW).invoice!.accountingHoldReason,
    ).toBeUndefined();
  });

  it("preserves nested snapshot lines without double counting rollups", () => {
    const input = report({
      lineSnapshots: [
        {
          id: "group",
          feeName: "Group",
          isRollup: true,
          netAmount: 120,
          children: [
            {
              id: "child",
              feeName: "Actual fee",
              preTaxAmount: 100,
              taxAmount: 20,
              netAmount: 120,
            },
          ],
        },
      ],
    });
    const lines = planBillingReportDocument(input, "finalized", NOW).invoice!.docData!.lineItems!;
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatchObject({ name: "Actual fee", grossAmount: 100 });
    const invalid = structuredClone(input);
    invalid.lineSnapshots![0].children![0].currency = "USD";
    expect(() => planBillingReportDocument(invalid, "draft", NOW)).toThrow("currencies must match");
  });

  it("creates an absolute-value credit note for negative BRs and an invoice for zero", () => {
    const draft = planBillingReportDocument(report({ netPayable: -25 }), "draft", NOW);
    expect(draft.invoice).toBeUndefined();
    expect(draft.creditNote).toMatchObject({
      amount: 25,
      status: "Draft",
      originatingInvoice: "",
      availableToApply: 0,
    });
    expect(draft.creditNote?.docData?.netPayable).toBe(25);
    expect(
      planBillingReportDocument(report({ netPayable: -25 }), "finalized", NOW).creditNote?.status,
    ).toBe("Unapplied");
    expect(
      planBillingReportDocument(report({ netPayable: 0 }), "finalized", NOW).invoice?.invAmt,
    ).toBe(0);
  });

  it("rechecks edited generated drafts before finalization", () => {
    const doc = planBillingReportDocument(report(), "draft", NOW).invoice!.docData!;
    expect(() => validateGeneratedDocument(doc, "Buyer")).not.toThrow();
    expect(() => validateGeneratedDocument({ ...doc, lineItems: [] }, "Buyer")).toThrow(
      "Finalization needs",
    );
    expect(() => validateGeneratedDocument({ ...doc, netPayable: Infinity }, "Buyer")).toThrow(
      "finite",
    );
  });

  it("relaxes only customer and named-line completeness for draft creation", () => {
    const incomplete = report({ customerName: "", fees: [] });
    expect(planBillingReportDocument(incomplete, "draft", NOW).invoice?.invoiceStatus).toBe(
      "Draft",
    );
    expect(() => planBillingReportDocument(incomplete, "finalized", NOW)).toThrow(
      "Finalization needs",
    );
    expect(() =>
      planBillingReportDocument(
        report({ lineSnapshots: [{ id: "line", feeName: "" }] }),
        "finalized",
        NOW,
      ),
    ).toThrow("Finalization needs");
  });

  it.each(["draft", "finalized"] as const)(
    "keeps mandatory integrity and simulation guards in %s mode",
    (mode) => {
      for (const invalid of [
        report({ netPayable: Number.NaN }),
        report({ buyerId: "" }),
        report({ currency: "" }),
        report({ status: "Approved" }),
        report({ displayOnlyScenario: true }),
        report({
          simulation: { operationId: "sim", scenarioKey: "s", obligationKey: "o", mode: "Full" },
        }),
        report({ lineSnapshots: [{ id: "line", feeName: "Usage", currency: "USD" }] }),
        report({ lineSnapshots: [{ id: "line", feeName: "Usage", netAmount: Infinity }] }),
      ]) {
        expect(() => planBillingReportDocument(invalid, mode, NOW)).toThrow();
      }
    },
  );
});

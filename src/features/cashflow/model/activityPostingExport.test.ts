import { describe, expect, it } from "vitest";
import {
  activityPostingStatuses,
  buildActivityExportRow,
  formatExtractedAdvice,
  getExtractedAdvice,
  isPostingNotCreated,
  type ExtractedPaymentAdvice,
} from "./activityPostingExport";
import type { AiPostingSuggestion, AiScanAttempt } from "./aiPostingTypes";

const attempt: AiScanAttempt = {
  emailId: "email",
  attemptedAt: "13 Feb 2026, 11:05 AM",
  outcome: "not_found",
  diagnosis: "No matching invoices found.",
  explanation: [
    "Has payment (INR 45,000 | 13 Feb 2026 | UTR123). Matching receipt found.",
    "Has document INV1 (10 Feb 2026 | INR 45,000). No matching document found.",
  ],
};
const suggestion = { status: "available" } as AiPostingSuggestion;
const activity = {
  sentDate: "13 Feb 2026, 10:20 AM",
  type: "received",
  senderName: "Accounts",
  senderEmail: "accounts@example.com",
  bodyPreview: "Advice",
};
const advice: ExtractedPaymentAdvice = {
  notCreatedReason: "missing-receipt",
  receipts: [
    {
      amount: "₹ 19,88,063.60",
      date: "03 Aug 2026",
      reference: "UTR456",
      documents: [
        {
          type: "Invoice",
          reference: "INV1",
          date: "16/06/26",
          amount: "₹ 3,85,914.28",
          deductions: [
            { type: "TDS", amount: "₹ 7,914.28" },
            { type: "Disc", amount: "₹ 1,85,914.28", reference: "CN2", date: "16/06/26" },
          ],
        },
        { type: "CreditNote", reference: "CN1", date: "16/06/26", amount: "₹ 1,85,914.28" },
      ],
    },
    { amount: "USD 9007199254740993.01", date: "2026-09-12", reference: "UTR789", documents: [] },
  ],
};

describe("Activity offline posting export", () => {
  it("includes both recognized missing-record outcomes", () => {
    expect(isPostingNotCreated([attempt], [])).toBe(true);
    const missingReceipt = {
      ...attempt,
      explanation: [
        attempt.explanation[0].replace("Matching receipt found.", "No matching receipt found."),
        attempt.explanation[1].replace("No matching document found.", "Matching invoice found."),
      ],
    };
    expect(isPostingNotCreated([missingReceipt], [])).toBe(true);
    expect(
      buildActivityExportRow(activity, [missingReceipt], []).ai_posting_suggestion_status,
    ).toBe("Not Created - No matching receipt found");
  });
  it("uses the latest scan and excludes all existing suggestion statuses", () => {
    for (const status of ["available", "accepted", "rejected"] as const)
      expect(isPostingNotCreated([attempt], [{ ...suggestion, status }])).toBe(false);
    expect(isPostingNotCreated([attempt, { ...attempt, outcome: "found" }], [])).toBe(false);
    expect(activityPostingStatuses([attempt], [])).toEqual(["not_created"]);
  });
  it("fails closed for unscanned, no-advice, unknown and incomplete extraction", () => {
    expect(isPostingNotCreated([], [])).toBe(false);
    for (const explanation of [
      ["No payment advice found."],
      ["Has payment (INR 45,000 | 13 Feb 2026 | UTR123). Unknown result."],
      [attempt.explanation[0]],
      [...attempt.explanation, "Service error"],
    ]) {
      expect(isPostingNotCreated([{ ...attempt, explanation }], [])).toBe(false);
    }
    expect(
      isPostingNotCreated([{ ...attempt, paymentAdvice: { receipts: advice.receipts } }], []),
    ).toBe(false);
  });
  it("preserves multiple receipts, dates, precision and distinct CN associations", () => {
    const detail = formatExtractedAdvice(advice);
    expect(detail).toContain(
      "> Invoice | INV1 | 16/06/26 | ₹ 3,85,914.28\n>> Less TDS | ₹ 7,914.28\n>> Less Disc | CN2 | 16/06/26 | ₹ 1,85,914.28\n> CreditNote | CN1",
    );
    expect(detail).toContain("\n\nReceipt | USD 9007199254740993.01 | 2026-09-12 | UTR789");
    const row = buildActivityExportRow(activity, [{ ...attempt, paymentAdvice: advice }], []);
    expect(row.credit_notes).toBe("CN1\nCN2");
    expect(row.customer_name).toBe("");
    expect(row.invoices).toBe("INV1");
    expect(getExtractedAdvice(attempt)?.receipts[0].amount).toBe("INR 45,000");
  });
});

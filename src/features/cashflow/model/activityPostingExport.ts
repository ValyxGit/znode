import type { AiPostingSuggestion, AiScanAttempt } from "./aiPostingTypes";

/** Source values stay as text: exports must not round amounts or reinterpret dates. */
export interface ExtractedAdviceDocument {
  type: "Invoice" | "DebitNote" | "CreditNote" | "Document";
  reference: string;
  date: string;
  amount: string;
  deductions?: {
    type: "TDS" | "Disc";
    amount: string;
    reference?: string;
    date?: string;
  }[];
}
export interface ExtractedPaymentAdvice {
  notCreatedReason?: "missing-receipt" | "missing-document" | "missing-receipt-and-document";
  receipts: {
    amount: string;
    date: string;
    reference: string;
    documents: ExtractedAdviceDocument[];
  }[];
}

/** Strict adapter for the existing demo scan templates, never arbitrary AI prose. */
export function getExtractedAdvice(
  attempt: AiScanAttempt | undefined,
): ExtractedPaymentAdvice | undefined {
  if (!attempt) return undefined;
  if (attempt.paymentAdvice) return attempt.paymentAdvice;
  const receipts: ExtractedPaymentAdvice["receipts"] = [];
  let missingReceipt = false;
  let missingDocument = false;
  for (const line of attempt.explanation) {
    const payment =
      /^Has payment \((.+?) \| (.+?) \| (.+?)\)\. (Matching receipt found\.|No matching receipt found\.)$/.exec(
        line,
      );
    if (payment) {
      receipts.push({ amount: payment[1], date: payment[2], reference: payment[3], documents: [] });
      missingReceipt ||= payment[4] === "No matching receipt found.";
      continue;
    }
    const doc =
      /^Has document (.+?) \((.+?) \| (.+?)\)\. (Matching (?:invoice|document) found\.|No matching document found\.)$/.exec(
        line,
      );
    if (doc && receipts.length) {
      receipts[receipts.length - 1].documents.push({
        type: doc[4] === "Matching invoice found." ? "Invoice" : "Document",
        reference: doc[1],
        date: doc[2],
        amount: doc[3],
      });
      missingDocument ||= doc[4] === "No matching document found.";
    } else {
      // Unrecognized lines must remain raw; never silently export incomplete evidence.
      return undefined;
    }
  }
  if (!receipts.length) return undefined;
  return {
    receipts,
    notCreatedReason:
      attempt.outcome !== "not_found"
        ? undefined
        : missingReceipt && missingDocument
          ? "missing-receipt-and-document"
          : missingReceipt
            ? "missing-receipt"
            : missingDocument
              ? "missing-document"
              : undefined,
  };
}

export function isPostingNotCreated(
  attempts: AiScanAttempt[],
  suggestions: AiPostingSuggestion[],
): boolean {
  if (suggestions.length) return false;
  const latest = attempts.at(-1);
  const evidence = getExtractedAdvice(latest);
  return (
    latest?.outcome === "not_found" &&
    !!evidence?.notCreatedReason &&
    evidence.receipts.some((receipt) => receipt.documents.length > 0)
  );
}

export function activityPostingStatuses(
  attempts: AiScanAttempt[],
  suggestions: AiPostingSuggestion[],
): string[] {
  return isPostingNotCreated(attempts, suggestions)
    ? ["not_created"]
    : [...new Set(suggestions.map((s) => s.status))];
}

export function formatExtractedAdvice(advice: ExtractedPaymentAdvice): string {
  return advice.receipts
    .map((receipt) =>
      [
        `Receipt | ${receipt.amount} | ${receipt.date} | ${receipt.reference}`,
        ...receipt.documents.flatMap((doc) => [
          `> ${doc.type} | ${doc.reference} | ${doc.date} | ${doc.amount}`,
          ...(doc.deductions ?? []).map((deduction) =>
            [`>> Less ${deduction.type}`, deduction.reference, deduction.date, deduction.amount]
              .filter(Boolean)
              .join(" | "),
          ),
        ]),
      ].join("\n"),
    )
    .join("\n\n");
}

export const ACTIVITY_EXPORT_COLUMNS = [
  "activity_time",
  "activity_type",
  "activity_by",
  "customer_name",
  "invoices",
  "credit_notes",
  "activity_comments",
  "ai_posting_suggestion_status",
  "ai_posting_suggestion_detail",
] as const;

export interface ActivityExportSource {
  sentDate: string;
  type: string;
  activityType?: string;
  senderName: string;
  senderEmail: string;
  customerName?: string;
  invoiceLinks?: string[];
  creditNoteLinks?: string[];
  bodyFull?: string;
  bodyPreview: string;
}

export function buildActivityExportRow(
  activity: ActivityExportSource,
  attempts: AiScanAttempt[],
  suggestions: AiPostingSuggestion[],
) {
  const latest = attempts.at(-1);
  const advice = getExtractedAdvice(latest);
  const documents = advice?.receipts.flatMap((receipt) => receipt.documents) ?? [];
  const notCreated = isPostingNotCreated(attempts, suggestions);
  const missing =
    advice?.notCreatedReason === "missing-receipt"
      ? "receipt"
      : advice?.notCreatedReason === "missing-document"
        ? "document"
        : "receipt /document";
  return {
    activity_time: activity.sentDate,
    activity_type:
      activity.activityType ??
      (activity.type === "received"
        ? "email_reply"
        : activity.type === "sent"
          ? "email"
          : activity.type),
    activity_by: `${activity.senderName} <${activity.senderEmail}>`,
    customer_name:
      activity.customerName ??
      suggestions.find((suggestion) => suggestion.bundle)?.bundle?.customer.name ??
      "",
    invoices: [
      ...new Set([
        ...(activity.invoiceLinks ?? []),
        ...documents.filter((d) => d.type !== "CreditNote").map((d) => d.reference),
      ]),
    ].join("\n"),
    credit_notes: [
      ...new Set([
        ...(activity.creditNoteLinks ?? []),
        ...documents.filter((d) => d.type === "CreditNote").map((d) => d.reference),
        ...documents.flatMap((d) =>
          (d.deductions ?? [])
            .filter((deduction) => deduction.type === "Disc" && deduction.reference)
            .map((deduction) => deduction.reference!),
        ),
      ]),
    ].join("\n"),
    activity_comments: activity.bodyFull ?? activity.bodyPreview,
    ai_posting_suggestion_status: notCreated
      ? `Not Created - No matching ${missing} found`
      : suggestions.length
        ? [...new Set(suggestions.map((s) => s.status))].join(", ")
        : (latest?.diagnosis ?? ""),
    ai_posting_suggestion_detail: advice
      ? formatExtractedAdvice(advice)
      : (latest?.explanation.join("\n") ?? ""),
  };
}

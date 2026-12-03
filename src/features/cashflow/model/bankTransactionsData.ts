/**
 * Bank-transaction model + seed data + derivation helpers for downstream
 * surfaces (Receipts page, Available-to-Post). Extracted from
 * BankTransactionsPage so the component file only exports React components,
 * keeping Vite's React Fast Refresh happy (no
 * `react-refresh/only-export-components` warnings).
 *
 * See `apps/web/src/app/components/cashflow/BankTransactionsPage.tsx` for
 * the consumer.
 */

/* ── Types ─────────────────────────────────────────────────────── */

/**
 * Credit categorisation per AGI PRD "BankCredit to Receipt and Customer
 * Identification". Applies to credit rows only — debit rows carry a
 * descriptive label in `category` (Payroll, Rent, etc.).
 *
 *   "Customer Collection" — auto-receipt created against this credit
 *   "Other Credits"       — default for credits with no matched customer
 */
export const CC = "Customer Collection";

export const OC = "Other Credits";

export interface BankTransaction {
  id: string;
  /** ISO yyyy-MM-dd. The Date column renders friendly. */
  date: string;
  bank: string;
  bankAccountId: string;
  /** Unified Category. For credits: CC | OC. For debits: descriptive. */
  category: string;
  narration: string;
  /** Signed amount — positive = credit, negative = debit. */
  amount: number;
  closingBalance: number;
  currency: string;
  isCredit: boolean;

  /* PRD additions — credit-only fields. */
  matchedCustomerId?: string;
  matchedCustomerName?: string;
  receiptId?: string;
  /** True while the CC categorisation is an AI suggestion (not yet user-confirmed). */
  aiAutoCategorised?: boolean;
  /**
   * Receipt already has a downstream posting/adjustment in SAP. Used to
   * mock the PRD's "deletion fails — undo postings first" failure path.
   */
  hasPosting?: boolean;
}

/* ── Date helpers ──────────────────────────────────────────────── */

const DATE_FMT = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

/** "2026-04-23" → "23 Apr 2026". Falls back to the input on parse failure. */
export function formatBankTransactionDate(iso: string): string {
  const d = new Date(iso + "T00:00:00");
  return Number.isNaN(d.getTime()) ? iso : DATE_FMT.format(d);
}

/** Infer the payment mode from a bank narration (NEFT/RTGS/IMPS/UPI…). */
function inferModeOfPayment(narration: string): "Bank Transfer" | "UPI" {
  return /UPI/i.test(narration) ? "UPI" : "Bank Transfer";
}

/* ── Derivations into downstream surfaces ──────────────────────── */

/**
 * Lossless map from a CC bank transaction to the Receipts page's `Receipt`
 * shape. Bank-sourced receipts are pinned to "Auto" / "Unposted" with the
 * customer-ledger placeholder "on_account" per PRD §Review Customer
 * Suggestion. `hasPosting` flips the status to "Posted".
 *
 * Returns the raw shape; the consumer is the AppContext composer which
 * imports the Receipt type without creating a circular value-level dep.
 */
export function bankTransactionToReceipt(t: BankTransaction): {
  id: string;
  transactionDate: string;
  modeOfPayment: "Bank Transfer" | "UPI";
  source: "Auto";
  reference: string;
  amount: number;
  status: "Unposted" | "Posted";
  currency: string;
  customerName: string;
  bank: string;
  notes: string;
  applicationState: "on_account";
} {
  return {
    id: t.receiptId ?? `bank_${t.id}`,
    transactionDate: formatBankTransactionDate(t.date),
    modeOfPayment: inferModeOfPayment(t.narration),
    source: "Auto",
    reference: t.narration,
    amount: t.amount,
    status: t.hasPosting ? "Posted" : "Unposted",
    currency: t.currency,
    customerName: t.matchedCustomerName ?? "",
    bank: t.bank,
    notes: "Auto-created from bank credit",
    applicationState: "on_account",
  };
}

/**
 * Lossless map from a CC bank transaction to the Available-to-Post page's
 * `PostingReceipt` shape. Already-posted receipts (hasPosting=true) are
 * filtered out by the caller — Available to Post only shows what's left.
 */
export function bankTransactionToPostingReceipt(t: BankTransaction): {
  id: string;
  transactionDate: string;
  reference: string;
  amount: number;
  availableForPosting: number;
  postedReceipt: number;
  postingStatus: "Unposted";
  bank: string;
  category: string;
  hasAiSuggestion: boolean;
} {
  return {
    id: t.receiptId ?? `bank_${t.id}`,
    transactionDate: formatBankTransactionDate(t.date),
    reference: t.narration,
    amount: t.amount,
    availableForPosting: t.amount,
    postedReceipt: 0,
    postingStatus: "Unposted",
    bank: t.bank,
    category: "Collections",
    // PRD: AI-Posting-Suggestion exists only while the categorisation is the
    // unconfirmed AI default. Confirmed-CC rows still need posting too, so
    // we set false in that case (entry is visible, no "magic" badge).
    hasAiSuggestion: !!t.aiAutoCategorised,
  };
}

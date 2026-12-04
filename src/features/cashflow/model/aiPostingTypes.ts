import type { ExtractedPaymentAdvice } from './activityPostingExport';
/**
 * Types for AI-driven Payment-Advice → Posting Suggestions.
 *
 * See PRD: (Receivables) AI Payment advice based posting suggestion.
 * Everything is per-workspace state; per-customer overrides live on the
 * Customer entity via `aiPostingOverride`.
 */

/** How receipts are matched to open documents by default. */
export type PostingMechanism = 'fifo' | 'payment-advice';

/** Which document date drives the FIFO oldest→newest ordering. */
export type FifoBasis = 'document-date' | 'document-due-date';

/** AI confidence bucket surfaced on every payment-advice-derived suggestion. */
export type AiConfidenceLevel = 'high' | 'medium' | 'low';

/** Customer-level override — takes precedence over the workspace default. */
export type CustomerAiPostingOverride = 'off' | 'fifo' | 'payment-advice';

/** Lifecycle status of a single AI posting suggestion. */
export type AiSuggestionStatus = 'available' | 'accepted' | 'rejected';

/** Posting readiness is separate from model confidence and review lifecycle. */
export type AiPostingReadiness = 'waiting-for-records' | 'needs-resolution' | 'ready-for-review';

export type AiReceiptMatchStatus = 'exact' | 'ambiguous' | 'missing' | 'reversed';
export type AiDocumentMatchStatus = 'all' | 'partial' | 'ambiguous' | 'missing' | 'stale';
export type AiPostingControlStatus = 'passed' | 'attention' | 'blocked';

export interface AiPostingControlCheck {
  id: string;
  label: string;
  status: AiPostingControlStatus;
  detail: string;
  /** Copy used when a demo recheck/resolution moves this control to passed. */
  passedDetail?: string;
}

export interface AiPostingException {
  id: string;
  label: string;
  detail: string;
  resolution: 'wait-for-record' | 'resolve-match' | 'review-change';
}

export interface AiProposedAllocation {
  id: string;
  targetId: string;
  targetType: 'invoice' | 'debit-note' | 'credit-note';
  targetLabel: string;
  /** Exact integer string in the currency's minor unit. */
  amountMinorUnits: string;
  currency: string;
}

/**
 * One independently reviewable payment from a source advice. The source email
 * can create several bundles; each bundle carries its own matches, controls,
 * allocations, exceptions and revision.
 */
export interface AiPostingBundle {
  id: string;
  revision: number;
  generatedAt: string;
  lastCheckedAt: string;
  readiness: AiPostingReadiness;
  customer: { id: string; name: string; buyerId: string };
  payment: {
    amountMinorUnits: string;
    currency: string;
    paymentDate: string;
    reference: string;
  };
  receiptMatch: {
    status: AiReceiptMatchStatus;
    receiptId?: string;
    detail: string;
  };
  documentMatch: {
    status: AiDocumentMatchStatus;
    matchedCount: number;
    totalCount: number;
    detail: string;
  };
  proposedAllocations: AiProposedAllocation[];
  controlChecks: AiPostingControlCheck[];
  exceptions: AiPostingException[];
}

/** Company-level knobs on the AI Posting Suggestions settings page. */
export interface AiPostingSettings {
  /** Send payment-advice requests automatically unless a customer overrides it. */
  autoPaymentAdviceEnabled: boolean;
  /** Master switch. When off, no suggestions are generated for the workspace. */
  enabled: boolean;
  /** Workspace default matching mechanism. */
  mechanism: PostingMechanism;
  /** FIFO sub-option (only meaningful when mechanism = "fifo" OR when a
   *  payment-advice suggestion needs to fall back to FIFO ordering). */
  fifoBasis: FifoBasis;
  /** When true, PA-derived suggestions at or above `autoPostThreshold` are
   *  posted automatically without human review. */
  autoPostEnabled: boolean;
  /** Confidence bucket at which auto-post kicks in. Requires PA mechanism. */
  autoPostThreshold: AiConfidenceLevel;
  /** Static magic email that customers/reps can forward advices to. */
  magicEmail: string;
  /** Newest-first audit log of setting changes. */
  history: AiPostingSettingsChange[];
}

/** One row in the AI Posting Suggestions setting change log. */
export interface AiPostingSettingsChange {
  id: string;
  /** ISO timestamp. */
  timestamp: string;
  /** Author display name. */
  author: string;
  /** Human-readable "what changed" line. */
  summary: string;
}

/** A single AI-generated posting suggestion for a receipt. */
export interface AiPostingSuggestion {
  id: string;
  /** The receipt (Available-to-Post row) this suggestion targets. */
  receiptId: string;
  /** Optional link back to the source Activity email(s). Multiple advices can
   *  arrive in one email; one advice can span multiple receipts. */
  sourceEmailIds: string[];
  /** How this suggestion was derived. */
  mechanism: PostingMechanism;
  /** Present when mechanism = "payment-advice". FIFO suggestions omit this. */
  confidence?: AiConfidenceLevel;
  status: AiSuggestionStatus;
  /** Attribution set when status !== "available". */
  actionedBy?: string;
  /** Display date, e.g. "12 Feb 2026, 10:22 AM". */
  actionedAt?: string;
  /** True when accepted by the auto-post threshold rather than a human. */
  autoPosted?: boolean;
  /** Structured audit reason when a reviewer rejects this revision. */
  rejectionReason?: string;
  /** ERP reference recorded only after posting succeeds. */
  sapReceiptId?: string;
  /** Exact posted amount captured from the reviewed bundle. */
  postedAmountMinorUnits?: string;
  /** Structured, auditable proposal reviewed and posted from Activity. */
  bundle?: AiPostingBundle;
}

/** Record of one "scan this email for payment advice" attempt — powers the
 *  card's retry affordance and the diagnostic panel when a scan comes back
 *  empty. Modeled as a natural-language AI response (what happened, why,
 *  and what to do next) rather than a fixed checklist of fields — a retry
 *  never asks the user anything first, it just reports back. See flow spec:
 *  recovering from a failed AI posting-suggestion scan. */
export interface AiScanAttempt {
  /** Structured source extraction, independent of whether Valyx records matched. */
  paymentAdvice?: ExtractedPaymentAdvice;
  /** The Activity email this attempt scanned. */
  emailId: string;
  /** Display timestamp, e.g. "11 Feb 2026, 02:14 PM". */
  attemptedAt: string;
  outcome: 'found' | 'not_found';
  /** Short, specific line naming what happened, e.g. "No matching invoices
   *  found." or "Payment advice matched." Bold in the UI. */
  diagnosis: string;
  /** One line per receipt, invoice/debit note, or credit note the scan
   *  checked, using the payment-advice matching response templates — e.g.
   *  "Has payment (INR 45,000 | 13 Feb 2026 | UTR2026021145789). Matching
   *  receipt found." Most attempts have one or a few lines; an advice
   *  covering several receipts has one block of lines per receipt. */
  explanation: string[];
  /** Who clicked "Retry scan" to produce this attempt — unset for the very
   *  first scan on an email (nothing to attribute a retry to yet) and for
   *  seeded demo history. Rendered as "{name} retried AI scanning on
   *  {attemptedAt}" directly above this attempt's turn. */
  triggeredBy?: string;
}

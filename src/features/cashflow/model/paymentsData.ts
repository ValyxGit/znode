/**
 * Payment-partner model + seed data for the Payments page ("Payments should
 * show all payment partner transactions" PRD). A partner is any collection
 * channel — a PG (Razorpay), a bank cash-management service (HDFC CMS) or
 * offline touchpoints (Airtel Payments Bank). Partner files arrive over
 * email forward, are processed against a stored column mapping, and land
 * here as PartnerPayment rows.
 *
 * Kept out of PaymentsPage.tsx so the component file only exports React
 * components (react-refresh/only-export-components).
 */

/* ── Types ─────────────────────────────────────────────────────── */

export interface PaymentPartner {
  id: string;
  name: string;
  /** Human category: "Payment gateway" | "Cash management service" | "Offline touchpoints". */
  type: string;
  /** Partner-side account / merchant ids covered by this connection. */
  accountIds: string[];
  /** Last successful file processed (display string). */
  lastSyncAt: string;
  /** Person and time recorded when this partner connection was created. */
  connectedBy?: { name: string; at: string };
  /** Connection health is separate from the last successful import. */
  connectionStatus?: "connected" | "reauthorisation-required";
  /** How data reaches Valyx — "Email forward" | "API". */
  syncMethod: string;
  /** The agreed file format registered for this partner. */
  fileFormat: string;
  /** Single char for the tile monogram. */
  logoChar: string;
  /** Tailwind classes for the monogram tile (token-only). */
  logoClass: string;
}

/** PRD C2 — a payment is Settled when linked to a BAT credit, else Collected. */
export type PartnerPaymentStatus = "Settled" | "Collected";

export interface PartnerPayment {
  id: string;
  partnerId: string;
  partnerName: string;
  paymentDatetime: string;
  customerName: string;
  method: string;
  /** Partner-side reference (payment id / UTR / receipt no). */
  reference: string;
  amount: number;
  fee: number;
  currency: string;
  status: PartnerPaymentStatus;
  settledDatetime: string | null;
  /**
   * Narration of the linked BAT credit (PRD C2a). Present only when
   * status = Settled. Multiple payments may share one settlement credit.
   */
  creditNarration?: string;
  /**
   * Partner-file metadata, searchable via has-key / has-value operators
   * (PRD C5). Values keep their source JSON type — partner payloads carry
   * numbers and booleans alongside strings.
   */
  metadata: Record<string, string | number | boolean>;
  /**
   * Present when the last payment→BAT reconciliation attempt failed
   * (PRD C4). Cleared when a later attempt succeeds.
   */
  recon?: {
    lastAttemptAt: string;
    error: string;
  };
}

/**
 * Narrations of the partner-settlement BAT credits (must match rows in
 * bankTransactionsData INITIAL_TRANSACTIONS so go-to lands on a result).
 */
export const AIRTEL_SETTLEMENT_NARRATION =
  "NEFT CR - AIRTEL PAYMENTS BANK SETTLEMENT 100AH UTR AIRP262170034821";

export const CMS_SETTLEMENT_NARRATION =
  "RTGS CR - HDFC CMS COLLECTIONS SETTLEMENT BATCH 0412 UTR HDFCC262141197";

export const RAZORPAY_SETTLEMENT_NARRATION =
  "NEFT CR - RAZORPAY SOFTWARE SETTLEMENT UTR RZPX262170055182";

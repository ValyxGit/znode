import type { FirstBillingPeriodEndRule } from "../feeBillingPeriod";
import type { ContractControls } from "../controls";

/**
 * A fee attached to a contract — captures the fee identity (which product
 * + fee from the catalog) plus the contract-specific billing rules that
 * govern when/how the fee is billed.
 *
 * Distinct from `Fee` (which lives on a Product and defines pricing):
 *   - `Fee` = pricing structure (rate cards, discounts, currencies)
 *   - `ContractFee` = `Fee` reference + per-contract billing config
 */
/** Tier row for variable (usage-based) discount. */
export interface ContractFeeDiscountTier {
  /** "100", "1000", "infinity"… in usage units. */
  upto: string;
  /** Discount amount + whether it's a flat currency value or a percentage. */
  amount: string;
  amountType: "currency" | "percent";
}

export interface ContractFeeDiscount {
  type: "fixed" | "variable";
  /** "1st bill", "2nd bill"… range applied to the discount window. */
  rangeStart?: string;
  rangeEnd?: string;
  /** Fixed discount: a single amount + type. Ignored when type === "variable". */
  fixedAmount?: string;
  fixedAmountType?: "currency" | "percent";
  /** Variable discount: tiered usage-based table. Ignored when type === "fixed". */
  tiers?: ContractFeeDiscountTier[];
}

export interface ContractFee {
  /** Composite stable id for React keys: `${productId}::${feeId}::${rowSeq}`. */
  id: string;
  feeId: string;
  productId: string;
  feeName: string;
  /** Optional inherited description from the master fee. */
  feeDescription?: string;
  productName: string;
  // ── Billing rules (per-contract) ──
  billingType: "Postpaid" | "Prepaid";
  billingCycleAmount: number;
  billingCycleUnit: "day" | "week" | "month" | "year";
  /**
   * Duration over which this fee is billed within the contract. Two modes:
   *   - Cycle mode (when the contract has no fixed start date): "1st Billing
   *     Cycle" through "Nth Billing Cycle".
   *   - Date mode (when the contract has a start date): ISO date strings.
   * `durationMode` indicates which one is in use.
   */
  durationMode: "cycle" | "date";
  durationStart: string;
  durationEnd: string;
  /** Optional ISO date for the first billing period close. */
  firstBillingPeriodEndDate?: string;
  /** Deferred calendar-alignment rule used while a draft has no concrete start date. */
  firstBillingPeriodEndRule?: FirstBillingPeriodEndRule;
  /** Immutable local date on which this fee first became active. */
  firstActivatedAt?: string;
  // ── Shared (Postpaid + Prepaid) ──
  /** Pre-tax discounts — one or more stackable discount blocks. */
  preTaxDiscounts?: ContractFeeDiscount[];
  // ── Postpaid-only ──
  /** Cumulate usage across N billing cycles (`"all"` = entire contract). */
  cumulateUsage?: { mode: "all" } | { mode: "specific"; cycles: number };
  // ── Prepaid-only ──
  /**
   * Estimated usage rows the customer pre-pays against. One row per
   * combination of the fee's attributes (e.g. Distance / DP / Journey).
   * Columns are derived from the fee's product attributes.
   */
  estimates?: Array<{
    id: string;
    /** Quantity in the fee's usage unit (e.g. "100" for 100 m). */
    quantity: string;
    /** apiName → selected value, one entry per attribute column. */
    attributeValues: Record<string, string>;
  }>;
  /** Whether saved prepaid estimate settings are used for billing. Missing
   *  means enabled for compatibility with contracts created before this flag. */
  estimateEnabled?: boolean;
  /**
   * Cadence the estimate covers, e.g. "1 month", "3 months". Drives how
   * the prepaid amount is amortised across billing cycles.
   */
  estimateIsFor?: string;
  /** When true, end-of-period reconciliation overwrites the estimate
   *  with the actual usage value. */
  overwriteEstimateWithActual?: boolean;
  /** Which directions of reconciliation are allowed when actuals differ
   *  from estimate. True-Up = bill more if usage exceeded estimate;
   *  True-Down = refund/credit if usage fell short. */
  adjustmentType?: { trueUp?: boolean; trueDown?: boolean };
}

export interface Contract {
  id: string;
  contractNumber: string;
  buyerId: string;
  customerName: string;
  startDate: string;
  endDate: string;
  startDateMs: number;
  duration: string;
  status: "Draft" | "Active" | "Cancelled" | "Scheduled" | "Expired";
  currency: string;
  /**
   * Display title for the contract, e.g. "Puma Sports/05/2026".
   * Optional — when missing, detail views derive it from
   * `customerName/{contractNumberMonth}/{year}`.
   */
  title?: string;
  // Names of fees attached to the contract. Used by the "Contains Fee(s)"
  // filter and surfaced in detail/summary views. Kept as a denormalised name
  // list so existing list-page filters keep working; richer billing config
  // lives in `attachedFees`.
  fees?: string[];
  /** Fully-configured fees with billing rules (the source of truth). */
  attachedFees?: ContractFee[];
  /**
   * Contract-level rules that apply across every fee in the contract unless
   * overridden. Optional — when undefined, the Contract Controls section
   * shows its empty state. Per Figma 9706:159252.
   */
  contractControls?: ContractControls;
  /**
   * Invoicing & Payment Terms — controls invoice generation, structure, and
   * payment behaviour. Per Figma 9706:159157.
   */
  invoicingTerms?: {
    splitInvoices?: boolean;
    creditTerm?: string;
    placeOfSupply?: string;
    paymentTerms?: string[];
    generalTerms?: string[];
    notes?: string[];
  };
  /**
   * Per-contract billing detail overrides — which of the customer's saved
   * addresses to use, etc. Falls back to the customer's first / second
   * saved address when undefined. Per Figma 9706:159083 (Billing Details).
   */
  billingDetails?: {
    /** Customer address ID for billing. Falls back to addresses[0]. */
    billingAddressId?: string;
    /** Customer address ID for shipping. Falls back to addresses[1] then [0]. */
    shippingAddressId?: string;
    /**
     * Selected customer GSTIN to print on invoices. Falls back to the
     * selected billing address's GSTIN, then to customer.gst. Captured
     * separately because customers can have multiple registered GSTINs
     * across states/establishments.
     */
    gstin?: string;
    /** Seller (My Company) GSTIN override. Falls back to the seller GSTIN
     *  whose state matches the selected seller billing address. */
    sellerGstin?: string;
    /** Seller (My Company) billing address ID override. */
    sellerAddressId?: string;
  };
}

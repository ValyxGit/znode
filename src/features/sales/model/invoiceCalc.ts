/**
 * Pure invoice/debit-note total calculations.
 *
 * Extracted verbatim from CreateInvoice's inline "Computed totals" block so the
 * money math lives in one testable place. No React, no rounding/settings here —
 * the caller applies `applyInvoiceRounding` to `grandTotal` to get net payable.
 *
 * Discount distribution modes:
 *   • equal  — split the form-level discount evenly across line items
 *   • weight — distribute proportionally to each line's subtotal share
 *   • manual — per-line `discount` is the only source; form-level input ignored
 *
 * GST model: each line's tax splits evenly into CGST + SGST (taxRate / 2 each).
 */

export type AmountType = "%" | "₹";
export type DiscountDistribution = "equal" | "weight" | "manual";

/** Minimal line-item shape the calc needs. Real LineItem types are structurally compatible. */
export interface CalcLineItem {
  quantity: number;
  rate: number;
  discount: number;
  discountType: AmountType;
  taxRate: number;
  tdsRate: number;
  tdsLabel: string;
}

export interface InvoiceCalcInput {
  lineItems: CalcLineItem[];
  discountDistribution: DiscountDistribution;
  /** Form-level discount type (ignored in manual mode). */
  discountType: AmountType;
  /** Form-level discount value (ignored in manual mode). */
  discountValue: number;
  postTaxDiscountType: AmountType;
  postTaxDiscountValue: number;
  /** Sum of additional charges (toll, parking, etc.). */
  additionalChargesTotal: number;
}

export interface InvoiceTotals {
  grossAmount: number;
  overallDiscount: number;
  totalDiscount: number;
  taxableAmount: number;
  cgst: number;
  sgst: number;
  cess: number;
  tdsBrokerage: number;
  totalAmount: number;
  postTaxDiscount: number;
  grandTotal: number;
}

/** Gross (pre-discount) amount of a single line. */
export function lineGross(it: CalcLineItem): number {
  return Math.max(0, it.quantity * it.rate);
}

/** Sum of every line's gross amount. */
export function grossAmountOf(lineItems: CalcLineItem[]): number {
  return lineItems.reduce((s, it) => s + lineGross(it), 0);
}

/** Form-level discount resolved to an absolute amount (0 in manual mode). */
export function overallDiscountOf(input: InvoiceCalcInput): number {
  if (input.discountDistribution === "manual") return 0;
  const value = Math.max(0, input.discountValue);
  return input.discountType === "%" ? (grossAmountOf(input.lineItems) * value) / 100 : value;
}

/**
 * The discount applied to a single line, accounting for distribution mode.
 * Exported so callers (e.g. TDS breakdown, per-line display) reuse identical math.
 */
export function effectiveLineDiscount(it: CalcLineItem, input: InvoiceCalcInput): number {
  const subtotal = lineGross(it);
  let discount = 0;
  if (input.discountDistribution === "manual") {
    const value = Math.max(0, it.discount);
    discount = it.discountType === "%" ? (subtotal * value) / 100 : value;
    return Math.min(subtotal, discount);
  }
  const overall = overallDiscountOf(input);
  const gross = grossAmountOf(input.lineItems);
  if (overall === 0 || input.lineItems.length === 0) return 0;
  if (input.discountDistribution === "equal") discount = overall / input.lineItems.length;
  if (input.discountDistribution === "weight") {
    discount = gross > 0 ? overall * (subtotal / gross) : 0;
  }
  return Math.min(subtotal, Math.max(0, discount));
}

/** Taxable value of a line after its effective discount. Never negative. */
export function taxableLineAmount(it: CalcLineItem, input: InvoiceCalcInput): number {
  return Math.max(0, lineGross(it) - effectiveLineDiscount(it, input));
}

/** TDS amounts grouped by label, for lines with a TDS rate > 0. */
export function computeTdsBreakdown(input: InvoiceCalcInput): { label: string; amount: number }[] {
  const map = new Map<string, number>();
  for (const it of input.lineItems) {
    if (it.tdsRate > 0) {
      const rate = Math.min(100, Math.max(0, it.tdsRate));
      const amt = (taxableLineAmount(it, input) * rate) / 100;
      if (amt > 0) map.set(it.tdsLabel, (map.get(it.tdsLabel) ?? 0) + amt);
    }
  }
  return Array.from(map.entries()).map(([label, amount]) => ({ label, amount }));
}

/** The full set of invoice totals (everything except settings-based rounding). */
export function computeInvoiceTotals(input: InvoiceCalcInput): InvoiceTotals {
  const { lineItems } = input;
  const grossAmount = grossAmountOf(lineItems);
  const overallDiscount = overallDiscountOf(input);
  const totalDiscount = lineItems.reduce((s, it) => s + effectiveLineDiscount(it, input), 0);
  const taxableAmount = lineItems.reduce((sum, it) => sum + taxableLineAmount(it, input), 0);
  const cgst = lineItems.reduce((sum, it) => {
    const rate = Math.min(100, Math.max(0, it.taxRate));
    return sum + (taxableLineAmount(it, input) * (rate / 2)) / 100;
  }, 0);
  const sgst = cgst;
  const cess = 0;
  const tdsBrokerage = lineItems.reduce((sum, it) => {
    const rate = Math.min(100, Math.max(0, it.tdsRate));
    return sum + (taxableLineAmount(it, input) * rate) / 100;
  }, 0);
  const totalAmount = taxableAmount + cgst + sgst - tdsBrokerage;
  const requestedPostTaxDiscount =
    input.postTaxDiscountType === "%"
      ? (totalAmount * Math.max(0, input.postTaxDiscountValue)) / 100
      : Math.max(0, input.postTaxDiscountValue);
  const postTaxDiscount = Math.min(totalAmount, requestedPostTaxDiscount);
  const grandTotal = Math.max(
    0,
    totalAmount - postTaxDiscount + Math.max(0, input.additionalChargesTotal),
  );
  return {
    grossAmount,
    overallDiscount,
    totalDiscount,
    taxableAmount,
    cgst,
    sgst,
    cess,
    tdsBrokerage,
    totalAmount,
    postTaxDiscount,
    grandTotal,
  };
}

/* ─── Per-debit-note detail data ─── */
export interface DebitNoteDocData {
  seller: {
    name: string;
    address: string;
    gstin: string;
    pan: string;
    cin: string;
    stateCode: string;
  };
  billTo: {
    name: string;
    address: string;
    stateCode: string;
    gstin: string;
    pan: string;
  };
  shipTo: {
    name: string;
    address: string;
    stateCode: string;
    gstin: string;
    pan: string;
  };
  debitNoteReference: string;
  placeOfSupply: string;
  /**
   * Single representative line item — kept for backwards compatibility with
   * the saved-debit-note mock data. New surfaces should pass `lineItems`
   * instead so each row renders separately.
   */
  lineItem: {
    name: string;
    description: string;
    hsnSac: string;
    qty: number;
    grossAmount: number;
    discount: number;
    taxableAmount: number;
    taxType: string;
    tds: string;
  };
  /** Optional override — when present, the table iterates over this array. */
  lineItems?: DebitNoteDocData["lineItem"][];
  taxBreakdown: { label: string; value: number }[];
  totalAmount: number;
  postTaxDiscount: number;
  tollParkingCharges?: number;
  grandTotal: number;
  netPayable: number;
  signatureCompany: string;
  postingsCount: number;
  adjustmentsCount: number;
  attachmentsCount: number;
  paymentTerms: string;
  /** Credit term label (e.g. "Net 30", "Custom") shown in the document header. */
  creditTerm?: string;
  /** Snapshot of the LUT/Bond entry attached at finalise time. See
   *  {@link import("./InvoiceDetail").InvoiceDocData} for the shape. */
  lutBond?: {
    type: "LUT" | "Bond";
    number: string;
    validFrom: string;
    validTo: string;
  };
  /** Shipping or billing country — shown on export debit notes with an LUT. */
  country?: string;
  /**
   * Optional General Terms text — when present, replaces the hardcoded
   * numbered list in the document preview.
   */
  termsAndConditions?: string;
  /**
   * Optional Bank Details — when present, overrides the hardcoded ICICI mock.
   */
  bankDetails?: {
    beneficiaryName: string;
    accountNo: string;
    ifscCode: string;
    swiftCode: string;
    bankName: string;
    /**
     * Printable lines resolved from the selected bank account's configured
     * display format (PRD #20). When present these replace the legacy fixed
     * five-row layout, so what prints is exactly what the user configured.
     */
    lines?: { label: string; value: string }[];
  };
}

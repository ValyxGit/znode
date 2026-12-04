/* ─── Per-invoice detail data ─── */
export interface InvoiceDocData {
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
  invoiceReference: string;
  placeOfSupply: string;
  /**
   * Single representative line item — kept for backwards compatibility with
   * the saved-invoice mock data. New surfaces (e.g. CreateInvoice's preview)
   * should pass `lineItems` instead so each row renders separately.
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
  lineItems?: InvoiceDocData['lineItem'][];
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
  /** Snapshot of the LUT/Bond entry the user picked at finalise time.
   *  Snapshotted (not just id-referenced) so historic invoices survive
   *  the entry later being edited or voided.
   *
   *  When present, the preview:
   *    • shows "LUT/Bond No.": <number> and "Validity": <from – to> in the
   *      header block (after Place of supply)
   *    • prints the export compliance line under the invoice title
   *    • surfaces `country` under a "Country" label */
  lutBond?: {
    type: 'LUT' | 'Bond';
    number: string;
    validFrom: string;
    validTo: string;
  };
  /** Country for the shipping (preferred) or billing address — mandatory to
   *  display on export invoices. Empty string when neither is known. */
  country?: string;
  /**
   * Optional General Terms text — when present, replaces the hardcoded
   * numbered list in the document preview. Pass the user-entered string from
   * the form to mirror what they wrote.
   */
  termsAndConditions?: string;
  /**
   * Optional Bank Details — when present, overrides the hardcoded ICICI mock.
   * Pass the user-selected bank account from the form to keep the preview
   * in sync with edit-mode values.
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

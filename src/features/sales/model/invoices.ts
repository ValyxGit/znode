export interface InvoiceAdjustment {
  id: string;
  amount: number;
  reason: string;
  type: 'credit' | 'debit';
  date: string;
  by: string;
}

export interface InvoiceCallLog {
  id: string;
  callType: 'Outgoing' | 'Incoming';
  callStatus: 'Connected' | 'Not Connected';
  remarks: string;
  createdAt: string;
}

export interface Invoice {
  billingReportId?: string;
  /** Prevent local accounting from guessing missing tax component allocations. */
  accountingHoldReason?: string;
  id: string;
  number: string;
  type: 'Invoice' | 'Proforma' | 'Recurring';
  date: string;
  customerName: string;
  buyerId: string;
  promiseToPayDate: string;
  dueDate: string;
  dueDays: number | null;
  dueDaysLabel: string | null;
  outstanding: number;
  acceptanceStatus: 'Pending' | 'Accepted' | 'Rejected' | '';
  invoiceStatus: 'Paid' | 'Draft' | 'Due' | 'Overdue' | 'Partially Paid' | 'Void';
  currency: string;
  invAmt: number;
  paidAmt: number;
  /* IRN (Invoice Reference Number) — Indian e-invoicing */
  irn?: string;
  digitallySigned?: boolean;
  /* Adjustments applied against this invoice */
  adjustments?: InvoiceAdjustment[];
  /* Marked as written-off (still has remaining outstanding for reporting) */
  writtenOff?: boolean;
  /** Outstanding amount captured at the moment the invoice was written off. */
  writtenOffAmount?: number;
  /** Credit term label (e.g. "Net 30", "Custom") used for display. */
  creditTerm?: string;
  reference?: string;
  comment?: string;
  generalTerms?: string;
  paymentTerms?: string;
  callLogs?: InvoiceCallLog[];
  /**
   * Snapshot of the document data captured at finalise time. When present
   * the detail screen renders this verbatim instead of falling back to the
   * hardcoded `getInvoiceDocData` mocks — so newly-created invoices show
   * exactly what the user filled in.
   */
  docData?: import('../index').InvoiceDocData;
  gstTreatment: string;
  /**
   * GST charged on this invoice (₹). Optional — used by the accounting
   * migration to compute the 2100 GST Output Liability opening balance
   * (Σ invoice GST − Σ credit-note GST). `interstate` decides whether it
   * lands in IGST vs split CGST/SGST.
   */
  gstAmount?: number;
  interstate?: boolean;
}

export interface DebitNoteAdjustment {
  id: string;
  amount: number;
  reason: string;
  type: "credit" | "debit";
  date: string;
  by: string;
}

export interface DebitNote {
  id: string;
  number: string;
  type: "Debit Note" | "Proforma" | "Recurring";
  date: string;
  customerName: string;
  buyerId: string;
  internalStakeholder: string;
  promiseToPayDate: string;
  dueDate: string;
  dueDays: number | null;
  dueDaysLabel: string | null;
  outstanding: number;
  acceptanceStatus: "Pending" | "Accepted" | "Rejected";
  debitNoteStatus: "Paid" | "Draft" | "Due" | "Overdue" | "Partially Paid" | "Void";
  currency: string;
  invAmt: number;
  paidAmt: number;
  irn?: string;
  digitallySigned?: boolean;
  adjustments?: DebitNoteAdjustment[];
  writtenOff?: boolean;
  /** Outstanding amount captured at the moment the debit note was written off. */
  writtenOffAmount?: number;
  /** Credit term label (e.g. "Net 30", "Custom") used for display. */
  creditTerm?: string;
  docData?: import("../index").DebitNoteDocData;
  gstTreatment: string;
  /** GST charged on this debit note, used by legacy journal snapshots. */
  gstAmount?: number;
  /** True for IGST; false for CGST + SGST. */
  interstate?: boolean;
}

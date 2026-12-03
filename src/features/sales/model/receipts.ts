export const receiptStatusMeanings = {
  Draft: "The receipt has been saved as a draft and is awaiting finalisation.",
  Unapplied: "None of the receipt amount has been applied to documents.",
  "Partially Applied": "Some of the receipt amount has been applied to documents.",
  Uncleared:
    "The receipt is parked in the general ledger and has not been allocated to a document.",
  "Partially Cleared":
    "Part of the receipt has been allocated to documents, and the rest is parked in the general ledger.",
  Cleared: "The receipt is fully applied and its full amount has cleared.",
  Void: "The receipt has been voided.",
} as const;

type ReceiptStatus = keyof typeof receiptStatusMeanings;

export const receiptStatuses = Object.keys(receiptStatusMeanings) as ReceiptStatus[];

const legacyReceiptStatuses = {
  Unposted: "Unapplied",
  "Partially Posted": "Partially Applied",
  Posted: "Uncleared",
} as const;

export function getReceiptStatus(status: Receipt["status"]): ReceiptStatus {
  switch (status) {
    case "Unposted":
    case "Partially Posted":
    case "Posted":
      return legacyReceiptStatuses[status];
    default:
      return status;
  }
}

export interface Receipt {
  id: string;
  transactionDate: string;
  modeOfPayment: "Bank Transfer" | "Cash" | "Cheque" | "UPI" | "Credit Card";
  source: "Manual" | "Auto" | "Import";
  reference: string;
  amount: number;
  /** Amount already posted against this receipt, when recorded by the prototype. */
  postedAmount?: number;
  status: ReceiptStatus | keyof typeof legacyReceiptStatuses;
  currency: string;
  customerName: string;
  bank: string;
  notes: string;
  attachmentCount?: number;
  createdAt?: string;
  createdBy?: string;
  /**
   * Accounting-migration inputs (optional). Used to compute opening balances
   * from receipts already in Valyx:
   *  - tdsAmount: TDS deducted from this receipt → 1300 TDS Receivable.
   *  - applicationState: where the money currently sits —
   *      "unidentified" → 2900 Unidentified Receipts (no customer yet),
   *      "on_account"   → 2200 Unearned Revenue (customer known, not applied),
   *      "applied"      → already reduced AR (no separate opening balance).
   */
  tdsAmount?: number;
  applicationState?: "unidentified" | "on_account" | "applied";
}

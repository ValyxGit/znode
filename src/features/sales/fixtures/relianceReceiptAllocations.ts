import type { Invoice } from "../index";

export const RELIANCE_RECEIPT_ID = "rcpt3";

const invoiceDefaults = {
  type: "Invoice",
  customerName: "Reliance Abu Sandeep Private Limited",
  buyerId: "DEMO-RELIANCE",
  promiseToPayDate: "",
  dueDate: "15 Feb 2026",
  dueDays: null,
  dueDaysLabel: null,
  outstanding: 0,
  acceptanceStatus: "Accepted",
  invoiceStatus: "Paid",
  currency: "INR",
  gstTreatment: "Registered Business – Regular",
} satisfies Partial<Invoice>;

export const RELIANCE_RECEIPT_INVOICES: Invoice[] = [
  {
    ...invoiceDefaults,
    id: "demo-reliance-receipt-invoice-1",
    number: "INV-REL-2026-001",
    date: "03 Feb 2026",
    invAmt: 12500,
    paidAmt: 12500,
  },
  {
    ...invoiceDefaults,
    id: "demo-reliance-receipt-invoice-2",
    number: "INV-REL-2026-002",
    date: "09 Feb 2026",
    invAmt: 7500,
    paidAmt: 7500,
  },
];

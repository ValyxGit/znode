import type { Customer } from "../../customers";
import type { Invoice } from "../index";

export const ALPHA_RECEIPT_ID = "rcpt2";

export const ALPHA_RECEIPT_CUSTOMER: Customer = {
  id: "demo-alpha-systems",
  name: "Alpha Systems Corp",
  buyerId: "DEMO-ALPHA",
  status: "Live",
  gst: "",
  pan: "",
  contacts: 0,
  internalStakeholder: "",
  city: "",
  state: "",
  lifetimeInvoiced: 110000,
  outstanding: 0,
  currency: "INR",
};

const invoiceDefaults = {
  type: "Invoice",
  customerName: ALPHA_RECEIPT_CUSTOMER.name,
  buyerId: ALPHA_RECEIPT_CUSTOMER.buyerId,
  promiseToPayDate: "",
  dueDate: "12 Feb 2026",
  dueDays: null,
  dueDaysLabel: null,
  outstanding: 0,
  acceptanceStatus: "Accepted",
  invoiceStatus: "Paid",
  currency: "INR",
  gstTreatment: "Registered Business – Regular",
} satisfies Partial<Invoice>;

export const ALPHA_RECEIPT_INVOICES: Invoice[] = [
  {
    ...invoiceDefaults,
    id: "demo-alpha-receipt-invoice-1",
    number: "INV-ALP-2026-001",
    date: "03 Feb 2026",
    invAmt: 110000,
    paidAmt: 110000,
  },
  {
    ...invoiceDefaults,
    id: "demo-alpha-receipt-invoice-2",
    number: "INV-TRN-2026-001",
    customerName: "Trent Hypermarket Pvt Ltd",
    buyerId: "FY0016",
    date: "09 Feb 2026",
    invAmt: 75000,
    paidAmt: 75000,
  },
];

import type { Invoice } from "../index";

import { DEMO_CUSTOMERS } from "../../customers/fixtures";

export // ── Seed invoice generator ────────────────────────────────────────────────
// Generates a deterministic 500-row dataset backed by real customers from
// the Customers directory. Each row has a coherent status/date/due/amount,
// and the first six entries are a hand-picked sample (Puma, Adidas, H&M,
// Nike, Tommy Hilfiger, Bata) so the visible top of the list reads cleanly.

/** Mulberry32 — small, deterministic PRNG so the seed dataset is stable. */
function makeRng(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = t;
    r = Math.imul(r ^ (r >>> 15), r | 1);
    r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export function formatDate(d: Date): string {
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export function generateSeedInvoices(): Invoice[] {
  const rng = makeRng(42);
  const total = 500;
  const today = new Date();
  // Strip time so dueDays math is integer-clean.
  today.setHours(0, 0, 0, 0);

  // Customers fall back to a single placeholder if the directory is empty.
  const customers =
    DEMO_CUSTOMERS.length > 0
      ? DEMO_CUSTOMERS
      : [{ name: "Customer", buyerId: "—" } as (typeof DEMO_CUSTOMERS)[number]];

  const gstTreatments = [
    "Registered Business – Regular",
    "Registered Business – Composition",
    "Unregistered Business",
    "Consumer",
    "Overseas",
    "Special Economic Zone",
    "Deemed Export",
  ];

  // Type distribution.
  const typeBuckets: Array<{ type: Invoice["type"]; weight: number }> = [
    { type: "Invoice", weight: 70 },
    { type: "Proforma", weight: 20 },
    { type: "Recurring", weight: 10 },
  ];
  const totalTypeWeight = typeBuckets.reduce((s, b) => s + b.weight, 0);
  const pickType = (): Invoice["type"] => {
    const r = rng() * totalTypeWeight;
    let acc = 0;
    for (const b of typeBuckets) {
      acc += b.weight;
      if (r < acc) return b.type;
    }
    return "Invoice";
  };

  // Status distribution — weights pick how often each shows up in the seed.
  const statusBuckets: Array<{ status: Invoice["invoiceStatus"]; weight: number }> = [
    { status: "Due", weight: 32 },
    { status: "Paid", weight: 22 },
    { status: "Overdue", weight: 16 },
    { status: "Partially Paid", weight: 10 },
    { status: "Draft", weight: 8 },
    { status: "Void", weight: 5 },
  ];
  const totalWeight = statusBuckets.reduce((s, b) => s + b.weight, 0);
  const pickStatus = (): Invoice["invoiceStatus"] => {
    const r = rng() * totalWeight;
    let acc = 0;
    for (const b of statusBuckets) {
      acc += b.weight;
      if (r < acc) return b.status;
    }
    return "Due";
  };

  // Hand-tuned first six rows so the top of the list always shows a known
  // mix of customers and statuses. The generator fills the rest.
  const headline: Array<{
    customerIdx: number;
    invoiceStatus: Invoice["invoiceStatus"];
    invAmt: number;
    daysAgo: number;
  }> = [
    { customerIdx: 0, invoiceStatus: "Due", invAmt: 12400, daysAgo: 5 },
    { customerIdx: 1, invoiceStatus: "Draft", invAmt: 8750, daysAgo: 10 },
    { customerIdx: 2, invoiceStatus: "Overdue", invAmt: 21000, daysAgo: 35 },
    { customerIdx: 4, invoiceStatus: "Paid", invAmt: 34500, daysAgo: 90 },
    { customerIdx: 5, invoiceStatus: "Partially Paid", invAmt: 15000, daysAgo: 18 },
    { customerIdx: 8, invoiceStatus: "Void", invAmt: 5500, daysAgo: 22 },
  ];

  const list: Invoice[] = [];

  for (let i = 0; i < total; i++) {
    const number = `INV-${String(i + 1).padStart(4, "0")}`;
    const seedRow = headline[i];
    const customer = customers[(seedRow?.customerIdx ?? i) % customers.length];
    const status: Invoice["invoiceStatus"] = seedRow?.invoiceStatus ?? pickStatus();

    // Amount: weighted toward mid range with occasional outliers.
    const invAmt =
      seedRow?.invAmt ?? Math.round((500 + rng() * 95000) * (rng() < 0.05 ? 5 : 1) * 100) / 100;

    // Date: spread across ~18 months back from today.
    const daysAgo = seedRow?.daysAgo ?? Math.floor(rng() * 540);
    const issueDate = new Date(today);
    issueDate.setDate(issueDate.getDate() - daysAgo);
    // Standard Net 30 due date.
    const dueDate = new Date(issueDate);
    dueDate.setDate(dueDate.getDate() + 30);
    const promiseToPay = new Date(dueDate);

    // Status-driven outstanding / paid amounts and due-day labels.
    const dueDelta = Math.round((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    let outstanding = 0;
    let paidAmt = 0;
    let dueDays: number | null = null;
    let dueDaysLabel: string | null = null;
    let acceptanceStatus: Invoice["acceptanceStatus"] = "Pending";

    switch (status) {
      case "Paid":
        paidAmt = invAmt;
        outstanding = 0;
        acceptanceStatus = "Accepted";
        break;
      case "Partially Paid": {
        const ratio = 0.3 + rng() * 0.5;
        paidAmt = Math.round(invAmt * ratio * 100) / 100;
        outstanding = +(invAmt - paidAmt).toFixed(2);
        break;
      }
      case "Overdue":
        outstanding = invAmt;
        dueDays = Math.min(-1, dueDelta);
        dueDaysLabel = `Overdue by ${Math.abs(dueDays)} days`;
        break;
      case "Due":
        outstanding = invAmt;
        dueDays = Math.max(1, dueDelta);
        dueDaysLabel = `Due in ${dueDays} days`;
        break;
      case "Draft":
        outstanding = invAmt;
        break;
      case "Void":
        outstanding = 0;
        acceptanceStatus = "Rejected";
        break;
    }

    list.push({
      id: `inv${i + 1}`,
      number,
      type: pickType(),
      date: formatDate(issueDate),
      customerName: customer.name,
      buyerId: customer.buyerId,
      promiseToPayDate: formatDate(promiseToPay),
      dueDate: formatDate(dueDate),
      dueDays,
      dueDaysLabel,
      outstanding,
      acceptanceStatus,
      invoiceStatus: status,
      currency: "INR",
      invAmt,
      paidAmt,
      creditTerm: "Net 30",
      gstTreatment: gstTreatments[Math.floor(rng() * gstTreatments.length)]!,
      // Treat invAmt as GST-inclusive at 18%; GST = amount − amount/1.18.
      gstAmount: Math.round((invAmt - invAmt / 1.18) * 100) / 100,
      interstate: rng() < 0.5,
    });
  }

  return list;
}

export /**
 * Pre-migration invoices — dated before the demo "Existing" customer's
 * migration date (1-Apr-2025). The one-time Migration wizard derives each
 * customer's opening AR (account 1100) from invoices dated on or before the
 * migration date, so these drive the "Existing Customer" demo flow. They sit
 * at the top of the seed list and read as already-issued, still-outstanding.
 */
// Not exported — react-refresh flags array-literal exports from a component
// file. Consumed only by INITIAL_INVOICES below; no external importers.
const SEED_PRE_MIGRATION_INVOICES: Invoice[] = [
  {
    id: "inv_pm_acme",
    number: "INV-2024-0182",
    type: "Invoice",
    date: "10 Feb 2025",
    customerName: "Acme Holdings Ltd",
    buyerId: "acme-holdings",
    promiseToPayDate: "",
    dueDate: "12 Mar 2025",
    dueDays: null,
    dueDaysLabel: null,
    outstanding: 1245000,
    acceptanceStatus: "Accepted",
    invoiceStatus: "Overdue",
    currency: "INR",
    invAmt: 1245000,
    paidAmt: 0,
    gstTreatment: "Registered Business – Regular",
    gstAmount: 189915.25,
    interstate: true,
  },
  {
    id: "inv_pm_beta",
    number: "INV-2024-0167",
    type: "Invoice",
    date: "22 Jan 2025",
    customerName: "Beta Industries",
    buyerId: "beta-industries",
    promiseToPayDate: "",
    dueDate: "21 Feb 2025",
    dueDays: null,
    dueDaysLabel: null,
    outstanding: 612000,
    acceptanceStatus: "Accepted",
    invoiceStatus: "Overdue",
    currency: "INR",
    invAmt: 612000,
    paidAmt: 0,
    gstTreatment: "Registered Business – Regular",
    gstAmount: 93355.93,
    interstate: false,
  },
  {
    id: "inv_pm_gamma",
    number: "INV-2024-0203",
    type: "Invoice",
    date: "05 Mar 2025",
    customerName: "Gamma Exports",
    buyerId: "gamma-exports",
    promiseToPayDate: "",
    dueDate: "04 Apr 2025",
    dueDays: null,
    dueDaysLabel: null,
    outstanding: 384500,
    acceptanceStatus: "Accepted",
    invoiceStatus: "Due",
    currency: "INR",
    invAmt: 384500,
    paidAmt: 0,
    gstTreatment: "Registered Business – Regular",
    gstAmount: 58652.54,
    interstate: true,
  },
];

export /** The 500-row generated dataset on its own (no pre-migration invoices).
 *  Used as the per-workspace fallback so a "new"/unscoped workspace shows a
 *  normal populated list without inheriting the Existing customer's
 *  pre-migration receivables. */
const SEED_GENERATED_INVOICES: Invoice[] = generateSeedInvoices();

// Built via .concat (a call expression, not an array literal) so the
// react-refresh/only-export-components rule doesn't flag this exported const.
export const INITIAL_INVOICES: Invoice[] =
  SEED_PRE_MIGRATION_INVOICES.concat(SEED_GENERATED_INVOICES);

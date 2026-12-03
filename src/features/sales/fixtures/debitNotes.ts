import type { DebitNote } from "../index";

import { DEMO_CUSTOMERS } from "../../customers/fixtures";
import { STAKEHOLDERS } from "../../customers/fixtures";

export // ── Seed debit note generator ────────────────────────────────────────────────
// Generates a deterministic 500-row dataset backed by real customers from
// the Customers directory. Each row has a coherent status/date/due/amount,
// and the first six entries are a hand-picked sample so the visible top of
// the list reads cleanly.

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

export function generateSeedDebitNotes(): DebitNote[] {
  const rng = makeRng(43);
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
  const typeBuckets: Array<{ type: DebitNote["type"]; weight: number }> = [
    { type: "Debit Note", weight: 70 },
    { type: "Proforma", weight: 20 },
    { type: "Recurring", weight: 10 },
  ];
  const totalTypeWeight = typeBuckets.reduce((s, b) => s + b.weight, 0);
  const pickType = (): DebitNote["type"] => {
    const r = rng() * totalTypeWeight;
    let acc = 0;
    for (const b of typeBuckets) {
      acc += b.weight;
      if (r < acc) return b.type;
    }
    return "Debit Note";
  };

  // Status distribution — weights pick how often each shows up in the seed.
  const statusBuckets: Array<{ status: DebitNote["debitNoteStatus"]; weight: number }> = [
    { status: "Due", weight: 32 },
    { status: "Paid", weight: 22 },
    { status: "Overdue", weight: 16 },
    { status: "Partially Paid", weight: 10 },
    { status: "Draft", weight: 8 },
    { status: "Void", weight: 5 },
  ];
  const totalWeight = statusBuckets.reduce((s, b) => s + b.weight, 0);
  const pickStatus = (): DebitNote["debitNoteStatus"] => {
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
    debitNoteStatus: DebitNote["debitNoteStatus"];
    invAmt: number;
    daysAgo: number;
  }> = [
    { customerIdx: 0, debitNoteStatus: "Due", invAmt: 12400, daysAgo: 5 },
    { customerIdx: 1, debitNoteStatus: "Draft", invAmt: 8750, daysAgo: 10 },
    { customerIdx: 2, debitNoteStatus: "Overdue", invAmt: 21000, daysAgo: 35 },
    { customerIdx: 4, debitNoteStatus: "Paid", invAmt: 34500, daysAgo: 90 },
    { customerIdx: 5, debitNoteStatus: "Partially Paid", invAmt: 15000, daysAgo: 18 },
    { customerIdx: 8, debitNoteStatus: "Void", invAmt: 5500, daysAgo: 22 },
  ];

  const list: DebitNote[] = [];

  for (let i = 0; i < total; i++) {
    const number = `DN-${String(i + 1).padStart(4, "0")}`;
    const seedRow = headline[i];
    const customer = customers[(seedRow?.customerIdx ?? i) % customers.length];
    const status: DebitNote["debitNoteStatus"] = seedRow?.debitNoteStatus ?? pickStatus();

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
    let acceptanceStatus: DebitNote["acceptanceStatus"] = "Pending";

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
      id: `dn${i + 1}`,
      number,
      type: pickType(),
      date: formatDate(issueDate),
      customerName: customer.name,
      buyerId: customer.buyerId,
      internalStakeholder: STAKEHOLDERS[i % STAKEHOLDERS.length]!.name,
      promiseToPayDate: formatDate(promiseToPay),
      dueDate: formatDate(dueDate),
      dueDays,
      dueDaysLabel,
      outstanding,
      acceptanceStatus,
      debitNoteStatus: status,
      currency: "INR",
      invAmt,
      paidAmt,
      creditTerm: "Net 30",
      gstTreatment: gstTreatments[Math.floor(rng() * gstTreatments.length)]!,
      gstAmount: Math.round((invAmt - invAmt / 1.18) * 100) / 100,
      interstate: rng() < 0.5,
    });
  }

  return list;
}

export const INITIAL_DEBIT_NOTES: DebitNote[] = generateSeedDebitNotes();

import type { CreditNote } from '../index';

import { DEMO_CUSTOMERS } from '../../customers/fixtures';
import { STAKEHOLDERS } from '../../customers/fixtures';

export // ── Seed credit note generator ────────────────────────────────────────────────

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

export function fmtDate(d: Date): string {
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function generateSeedCreditNotes(): CreditNote[] {
  const rng = makeRng(71);
  const total = 200;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const customers =
    DEMO_CUSTOMERS.length > 0
      ? DEMO_CUSTOMERS
      : [{ name: 'Customer', buyerId: '—' } as (typeof DEMO_CUSTOMERS)[number]];

  const types = ['Adjustment', 'Discount', 'Promo', 'Return', 'Write-off'];

  const gstTreatments = [
    'Registered Business – Regular',
    'Registered Business – Composition',
    'Unregistered Business',
    'Consumer',
    'Overseas',
    'Special Economic Zone',
    'Deemed Export',
  ];

  const statusBuckets: Array<{ status: CreditNote['status']; weight: number }> = [
    { status: 'Unapplied', weight: 35 },
    { status: 'Partially Applied', weight: 25 },
    { status: 'Fully Applied', weight: 20 },
    { status: 'Draft', weight: 12 },
    { status: 'Void', weight: 8 },
  ];
  const totalWeight = statusBuckets.reduce((s, b) => s + b.weight, 0);
  const pickStatus = (): CreditNote['status'] => {
    const r = rng() * totalWeight;
    let acc = 0;
    for (const b of statusBuckets) {
      acc += b.weight;
      if (r < acc) return b.status;
    }
    return 'Unapplied';
  };

  const list: CreditNote[] = [];

  for (let i = 0; i < total; i++) {
    const number = `CN-${String(i + 1).padStart(4, '0')}`;
    const customer = customers[i % customers.length]!;
    const status = pickStatus();
    const amount = Math.round((500 + rng() * 50000) * 100) / 100;
    const daysAgo = Math.floor(rng() * 365);
    const issueDate = new Date(today);
    issueDate.setDate(issueDate.getDate() - daysAgo);
    const originatingInvoice = `INV-${String(Math.floor(rng() * 9000) + 1000).padStart(4, '0')}`;

    let availableToApply = 0;
    let appliedInvoices = '';

    switch (status) {
      case 'Unapplied':
      case 'Draft':
        availableToApply = amount;
        break;
      case 'Partially Applied': {
        const ratio = 0.3 + rng() * 0.5;
        availableToApply = Math.round(amount * (1 - ratio) * 100) / 100;
        appliedInvoices = `INV-${String(Math.floor(rng() * 9000) + 1000).padStart(4, '0')}`;
        break;
      }
      case 'Fully Applied':
        availableToApply = 0;
        appliedInvoices = `INV-${String(Math.floor(rng() * 9000) + 1000).padStart(4, '0')}`;
        break;
      case 'Void':
        availableToApply = 0;
        break;
    }

    list.push({
      id: `cn${i + 1}`,
      number,
      date: fmtDate(issueDate),
      customerName: customer.name,
      buyerId: customer.buyerId,
      type: types[Math.floor(rng() * types.length)]!,
      amount,
      availableToApply,
      status,
      currency: 'INR',
      invAmt: amount,
      originatingInvoice,
      appliedInvoices,
      internalStakeholder: STAKEHOLDERS[i % STAKEHOLDERS.length]!.name,
      gstTreatment: gstTreatments[Math.floor(rng() * gstTreatments.length)]!,
      // GST-inclusive at 18%; mirrors the invoice seed convention.
      gstAmount: Math.round((amount - amount / 1.18) * 100) / 100,
      interstate: rng() < 0.5,
    });
  }

  return list;
}

export const DEMO_CREDIT_NOTES: CreditNote[] = generateSeedCreditNotes();

/**
 * Migration wizard — opening-balance derivation.
 *
 * Two sources of truth feed the wizard's "Derived balances" step:
 *
 * 1. Live customer documents (Invoices, Credit Notes, Debit Notes) dated on
 *    or before the migration date — produce the **per-customer AR (1100)**
 *    opening balance.
 * 2. The legacy-ledger mapping the user does in Step 3 — produces opening
 *    balances for every other account (banks, PG, GST, TDS, Unearned, etc.).
 *
 * The two streams meet in `computeOpeningBalances`, which returns a single
 * flat list of `{ accountId, customerId?, dr, cr }` rows ready to be posted
 * as journal lines on activation. Account 3000 is the offset side of every
 * row — we don't materialise the 3000 entries here; the wizard does that in
 * one pass after summing.
 */

import type { Invoice } from "../../sales/index";
import type { CreditNote } from "../../sales/index";
import type { DebitNote } from "../../sales/index";
import type { Receipt } from "../../sales/index";
import type { LegacyLedger } from "../types";
import { ACC_ID } from "../accountIds";

/** Parse a "DD MMM YYYY" or ISO date string into a Date. Returns null if it
 *  can't be parsed; callers should treat null as "ignore this row". */
function parseDocDate(raw: string): Date | null {
  if (!raw) return null;
  // ISO first.
  if (/^\d{4}-\d{2}-\d{2}/.test(raw)) {
    const d = new Date(raw);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  // "DD MMM YYYY"
  const m = raw.match(/^(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})$/);
  if (!m) return null;
  const [, day, mon, year] = m;
  const idx = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ].indexOf(mon!);
  if (idx < 0) return null;
  return new Date(Number(year), idx, Number(day));
}

/** Inclusive on-or-before check tolerant of mixed string formats. */
function onOrBefore(docDate: string, migrationDate: string): boolean {
  const d = parseDocDate(docDate);
  const m = parseDocDate(migrationDate);
  if (!d || !m) return false;
  return d.getTime() <= m.getTime();
}

export interface DerivedRow {
  /** Stable client-side key, e.g. `ar-cust_acme`. */
  key: string;
  /** CoA leaf account ID this row posts against. */
  accountId: string;
  /** Optional — only set on AR lines (account 1100), which require a
   *  customer per the PRD. */
  customerId: string | null;
  /** Display label for the review table. */
  label: string;
  /** Always positive. The `side` field decides Dr vs Cr at journal time. */
  amount: number;
  side: "Dr" | "Cr";
  /** Where this row came from — "live" for AR derived from open invoices,
   *  "legacy" for mapped legacy ledgers. Drives the "Source" column. */
  origin: "live" | "legacy";
}

export interface ArByCustomerRow {
  customerId: string;
  customerName: string;
  /** Net AR balance (positive = customer owes us, negative = we owe customer). */
  net: number;
  invoiceCount: number;
  cnCount: number;
  dnCount: number;
}

/**
 * Per-customer AR balance from open invoices, debit notes, and credit notes
 * dated on or before the migration date. Positive `net` becomes a Dr 1100
 * row; negative becomes a Cr 1100 row (the customer is in advance).
 */
export function computeArByCustomer(
  invoices: Invoice[],
  creditNotes: CreditNote[],
  debitNotes: DebitNote[],
  migrationDate: string,
): ArByCustomerRow[] {
  const byCustomer = new Map<string, ArByCustomerRow>();
  const bump = (key: string, name: string): ArByCustomerRow => {
    let row = byCustomer.get(key);
    if (!row) {
      row = {
        customerId: key,
        customerName: name,
        net: 0,
        invoiceCount: 0,
        cnCount: 0,
        dnCount: 0,
      };
      byCustomer.set(key, row);
    }
    return row;
  };

  for (const inv of invoices) {
    if (!onOrBefore(inv.date, migrationDate)) continue;
    if (inv.outstanding <= 0) continue;
    const row = bump(inv.buyerId || inv.customerName, inv.customerName);
    row.net += inv.outstanding;
    row.invoiceCount += 1;
  }
  for (const cn of creditNotes) {
    if (!onOrBefore(cn.date, migrationDate)) continue;
    if (cn.availableToApply <= 0) continue;
    const row = bump(cn.buyerId || cn.customerName, cn.customerName);
    row.net -= cn.availableToApply;
    row.cnCount += 1;
  }
  for (const dn of debitNotes) {
    if (!onOrBefore(dn.date, migrationDate)) continue;
    if (dn.outstanding <= 0) continue;
    const row = bump(dn.buyerId || dn.customerName, dn.customerName);
    row.net += dn.outstanding;
    row.dnCount += 1;
  }

  return Array.from(byCustomer.values())
    .filter((r) => r.net !== 0)
    .sort((a, b) => b.net - a.net);
}

/**
 * Roll the AR-by-customer rows + the legacy-ledger mappings into a single
 * flat list of `DerivedRow` ready for journal posting.
 *
 * `mapping` is keyed by legacy-ledger ID → CoA account ID. Unmapped legacy
 * rows are skipped (and surfaced as warnings elsewhere).
 */
export function computeOpeningBalances({
  ar,
  legacyLedgers,
  mapping,
  arAccountId,
}: {
  ar: ArByCustomerRow[];
  legacyLedgers: LegacyLedger[];
  mapping: Record<string, string | undefined>;
  /** Usually `ACC_ID.AR`, i.e. `acc_1100`. */
  arAccountId: string;
}): DerivedRow[] {
  const out: DerivedRow[] = [];

  for (const row of ar) {
    if (row.net === 0) continue;
    out.push({
      key: `ar-${row.customerId}`,
      accountId: arAccountId,
      customerId: row.customerId,
      label: row.customerName,
      amount: Math.abs(row.net),
      side: row.net > 0 ? "Dr" : "Cr",
      origin: "live",
    });
  }

  for (const lg of legacyLedgers) {
    const targetAccountId = mapping[lg.id];
    if (!targetAccountId) continue;
    if (lg.closingBalance <= 0) continue;
    out.push({
      key: `legacy-${lg.id}`,
      accountId: targetAccountId,
      customerId: null,
      label: lg.name,
      amount: lg.closingBalance,
      side: lg.side,
      origin: "legacy",
    });
  }

  return out;
}

/**
 * Auto-computed opening balances for the system-derivable accounts, per the
 * doc's Step 4 — derived from transactions already in Valyx (NOT from legacy
 * ledgers, which only cover external/non-derivable accounts like banks):
 *
 *   • 2100 GST Output Liability  = Σ invoice GST − Σ credit-note GST
 *                                  (split IGST vs CGST/SGST by `interstate`)
 *   • 1300 TDS Receivable        = Σ TDS deducted on receipts
 *   • 2900 Unidentified Receipts = Σ receipts not yet identified to a customer
 *   • 2200 Unearned Revenue      = Σ on-account / advance receipts
 *
 * Only documents dated on or before `migrationDate` count. Zero-value rows
 * are dropped.
 */
export function computeDerivedAccountRows({
  invoices,
  creditNotes,
  receipts,
  migrationDate,
}: {
  invoices: Invoice[];
  creditNotes: CreditNote[];
  receipts: Receipt[];
  migrationDate: string;
}): DerivedRow[] {
  const out: DerivedRow[] = [];

  // ── 2100 GST Output Liability ──
  let invInter = 0;
  let invIntra = 0;
  for (const inv of invoices) {
    if (!inv.gstAmount || inv.gstAmount <= 0) continue;
    if (!onOrBefore(inv.date, migrationDate)) continue;
    if (inv.interstate) invInter += inv.gstAmount;
    else invIntra += inv.gstAmount;
  }
  let cnGst = 0;
  for (const cn of creditNotes) {
    if (!cn.gstAmount || cn.gstAmount <= 0) continue;
    if (!onOrBefore(cn.date, migrationDate)) continue;
    cnGst += cn.gstAmount;
  }
  const invTotal = invInter + invIntra;
  if (invTotal > 0) {
    // Net the credit-note GST reversal proportionally across the buckets.
    const netInter = Math.max(0, invInter - cnGst * (invInter / invTotal));
    const netIntra = Math.max(0, invIntra - cnGst * (invIntra / invTotal));
    const round2 = (n: number) => Math.round(n * 100) / 100;
    if (netInter > 0) {
      out.push({
        key: "gst-igst",
        accountId: ACC_ID.IGST,
        customerId: null,
        label: "IGST output on invoices (computed)",
        amount: round2(netInter),
        side: "Cr",
        origin: "live",
      });
    }
    if (netIntra > 0) {
      out.push({
        key: "gst-cgst",
        accountId: ACC_ID.CGST,
        customerId: null,
        label: "CGST output on invoices (computed)",
        amount: round2(netIntra / 2),
        side: "Cr",
        origin: "live",
      });
      out.push({
        key: "gst-sgst",
        accountId: ACC_ID.SGST,
        customerId: null,
        label: "SGST output on invoices (computed)",
        amount: round2(netIntra / 2),
        side: "Cr",
        origin: "live",
      });
    }
  }

  // ── Receipt-derived: TDS (1300), Unidentified (2900), Unearned (2200) ──
  let tds = 0;
  let unidentified = 0;
  let unearned = 0;
  for (const r of receipts) {
    if (!onOrBefore(r.transactionDate, migrationDate)) continue;
    if (r.tdsAmount && r.tdsAmount > 0) tds += r.tdsAmount;
    if (r.applicationState === "unidentified") unidentified += r.amount;
    else if (r.applicationState === "on_account") unearned += r.amount;
  }
  if (tds > 0) {
    out.push({
      key: "tds-receivable",
      accountId: ACC_ID.TDS,
      customerId: null,
      label: "TDS deducted on receipts (computed)",
      amount: tds,
      side: "Dr",
      origin: "live",
    });
  }
  if (unidentified > 0) {
    out.push({
      key: "unidentified-receipts",
      accountId: ACC_ID.UNIDENTIFIED,
      customerId: null,
      label: "Unidentified receipts (computed)",
      amount: unidentified,
      side: "Cr",
      origin: "live",
    });
  }
  if (unearned > 0) {
    out.push({
      key: "unearned-revenue",
      accountId: ACC_ID.UNEARNED,
      customerId: null,
      label: "Customer advances (computed)",
      amount: unearned,
      side: "Cr",
      origin: "live",
    });
  }

  return out;
}

/** True when a document predates the company's live migration date.
 *  Returns false until activation so badges only show post-activate. */
export function isPreAccountingRecord(
  docDate: string,
  companySettings: {
    onboardingComplete: boolean;
    migrationMode: "new" | "existing" | null;
    migrationDate: string | null;
  },
): boolean {
  if (!companySettings.onboardingComplete) return false;
  if (companySettings.migrationMode !== "existing") return false;
  if (!companySettings.migrationDate) return false;
  return onOrBefore(docDate, companySettings.migrationDate);
}

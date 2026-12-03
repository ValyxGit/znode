/**
 * Journal engine — pure functions.
 *
 * The engine never references account codes directly; it resolves them through
 * `accountRoleMappings`, which decouples journal generation from the user's
 * Chart of Accounts customization. See DoubleEntry-Phase1-PRD.md Section 9.
 *
 * Phase 1 implements:
 *   - resolveAccount: role + dimension → Account
 *   - buildInvoiceJournal / buildCreditNoteJournal / buildDebitNoteJournal /
 *     buildReceiptJournal / buildWriteOffJournal
 *
 * All builders are pure and side-effect free. They return either a
 * { journal, lines } pair or an Error describing why generation failed.
 */

import type {
  Account,
  AccountRoleMapping,
  Journal,
  JournalLine,
  MappingDimension,
  Role,
} from "../types";
import type { Invoice } from "../../sales/index";
import type { CreditNote } from "../../sales/index";
import type { DebitNote } from "../../sales/index";
import type { Receipt } from "../../sales/index";

// ── Resolver ──────────────────────────────────────────────────────────────────

export interface ResolverState {
  chartOfAccounts: Account[];
  accountRoleMappings: AccountRoleMapping[];
}

/**
 * Resolve a role (with optional dimension) to a Chart of Accounts account.
 *
 * Resolution precedence:
 *   1. Exact match on (role, dimension, dimensionId)
 *   2. Company-level fallback (role, null, null)
 *
 * Returns null when no mapping exists or the mapped account is missing,
 * inactive, or has children (non-leaf). The caller is expected to surface
 * this as a JournalError.
 */
export function resolveAccount(
  state: ResolverState,
  role: Role,
  dimension?: MappingDimension | null,
  dimensionId?: string | null,
): Account | null {
  const { accountRoleMappings, chartOfAccounts } = state;

  let mapping: AccountRoleMapping | undefined;
  if (dimension && dimensionId) {
    mapping = accountRoleMappings.find(
      (m) => m.role === role && m.dimension === dimension && m.dimensionId === dimensionId,
    );
  }
  if (!mapping) {
    mapping = accountRoleMappings.find(
      (m) => m.role === role && m.dimension === null && m.dimensionId === null,
    );
  }
  if (!mapping) return null;

  const account = chartOfAccounts.find((a) => a.id === mapping.accountId);
  if (!account) return null;
  if (!account.isActive) return null;

  // Leaf check: account must not have any active children.
  const hasChildren = chartOfAccounts.some((a) => a.parentId === account.id && a.isActive);
  if (hasChildren) return null;

  return account;
}

// ── Date parsing ──────────────────────────────────────────────────────────────

const MONTH_INDEX: Record<string, number> = {
  Jan: 0,
  Feb: 1,
  Mar: 2,
  Apr: 3,
  May: 4,
  Jun: 5,
  Jul: 6,
  Aug: 7,
  Sep: 8,
  Oct: 9,
  Nov: 10,
  Dec: 11,
};

/**
 * Convert a seed date string like "09 Feb 2026" or "9 Feb 2026" to ISO
 * "2026-02-09". Falls back to today's ISO if parsing fails — keeps the
 * engine from throwing on weird seed data.
 */
export function toIsoDate(input: string): string {
  const m = input.trim().match(/^(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})$/);
  if (m && MONTH_INDEX[m[2]] !== undefined) {
    const day = m[1].padStart(2, "0");
    const month = String(MONTH_INDEX[m[2]] + 1).padStart(2, "0");
    return `${m[3]}-${month}-${day}`;
  }
  // Try Date parsing as a fallback (handles ISO and a few other formats).
  const d = new Date(input);
  if (!isNaN(d.getTime())) {
    return d.toISOString().slice(0, 10);
  }
  return new Date().toISOString().slice(0, 10);
}

// ── Journal numbering ─────────────────────────────────────────────────────────

export function formatJournalNumber(seq: number): string {
  return `JNL-${String(seq).padStart(4, "0")}`;
}

// ── ID generation (deterministic where possible) ──────────────────────────────

/**
 * Deterministic ID for bootstrap-generated journals so repeated mounts in
 * dev/StrictMode don't multiply journals. The seed-id pattern is:
 *   `j_${sourceType}_${sourceId}` for the journal itself
 *   `jl_${sourceType}_${sourceId}_${roleSlug}` for each line
 */
export function bootstrapJournalId(sourceType: string, sourceId: string): string {
  return `j_${sourceType}_${sourceId}`;
}

export function bootstrapJournalLineId(
  sourceType: string,
  sourceId: string,
  lineKey: string,
): string {
  return `jl_${sourceType}_${sourceId}_${lineKey}`;
}

// ── Builder output ────────────────────────────────────────────────────────────

export interface JournalBuildResult {
  journal: Journal;
  lines: JournalLine[];
}

export interface JournalBuildContext extends ResolverState {
  /** Sequence number for journalNumber generation. */
  seq: number;
  /** Defaults to "System". */
  createdBy?: string;
  /** Defaults to source-type-specific trigger string. */
  triggerSource?: string;
  /** ISO datetime. Defaults to now. */
  createdAt?: string;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

/** Round to 2 decimal places. */
function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/** Back out a legacy GST split from a gross amount. */
export function splitGst(gross: number, rate = 0.18): { base: number; igst: number } {
  const base = round2(gross / (1 + rate));
  const igst = round2(gross - base);
  return { base, igst };
}

export interface OutputTaxComponents {
  base: number;
  tdsReceivable: number;
  cgst: number;
  sgst: number;
  igst: number;
  utgst: number;
  cess: number;
}

interface TaxableDocumentSnapshot {
  amount: number;
  taxBreakdown?: { label: string; value: number }[];
  gstAmount?: number;
  interstate?: boolean;
}

/**
 * Resolve output tax from the immutable document snapshot. New documents carry
 * labelled tax rows; legacy seed rows carry a GST total and interstate flag.
 * Only old records with neither form of metadata retain the 18% IGST fallback.
 */
export function deriveOutputTax(snapshot: TaxableDocumentSnapshot): OutputTaxComponents {
  const amount = Math.max(0, round2(snapshot.amount));
  const rows = snapshot.taxBreakdown;

  const valueFor = (prefix: string) =>
    round2(
      (rows ?? [])
        .filter((row) => row.label.trim().toUpperCase().startsWith(prefix))
        .reduce((sum, row) => sum + Math.max(0, row.value), 0),
    );

  let cgst = valueFor("CGST");
  let sgst = valueFor("SGST");
  let igst = valueFor("IGST");
  let utgst = valueFor("UTGST");
  let cess = valueFor("CESS");
  const tdsReceivable = round2(
    (rows ?? [])
      .filter((row) => row.value < 0 && !row.label.trim().toUpperCase().startsWith("DISCOUNT"))
      .reduce((sum, row) => sum + Math.abs(row.value), 0),
  );

  if (!rows) {
    const explicitGst = Math.min(amount, Math.max(0, round2(snapshot.gstAmount ?? 0)));
    if (snapshot.gstAmount !== undefined) {
      if (snapshot.interstate !== false) {
        igst = explicitGst;
      } else {
        cgst = round2(explicitGst / 2);
        sgst = round2(explicitGst - cgst);
      }
    } else {
      const legacy = splitGst(amount);
      igst = legacy.igst;
    }
  }

  const taxTotal = cgst + sgst + igst + utgst + cess;
  if (taxTotal > amount && taxTotal > 0) {
    const scale = amount / taxTotal;
    cgst = round2(cgst * scale);
    sgst = round2(sgst * scale);
    igst = round2(igst * scale);
    utgst = round2(utgst * scale);
    cess = round2(amount - cgst - sgst - igst - utgst);
  }

  return {
    base: round2(amount + tdsReceivable - cgst - sgst - igst - utgst - cess),
    tdsReceivable,
    cgst,
    sgst,
    igst,
    utgst,
    cess,
  };
}

const TAX_ROLE_BY_COMPONENT = {
  cgst: "GST_OUTPUT_CGST",
  sgst: "GST_OUTPUT_SGST",
  igst: "GST_OUTPUT_IGST",
  utgst: "GST_OUTPUT_UTGST",
  cess: "CESS_OUTPUT",
} as const satisfies Record<Exclude<keyof OutputTaxComponents, "base" | "tdsReceivable">, Role>;

function buildOutputTaxLines(
  ctx: JournalBuildContext,
  components: OutputTaxComponents,
  journalId: string,
  sourceType: "invoice" | "credit-note" | "debit-note",
  sourceId: string,
  direction: "credit" | "debit",
): JournalLine[] | { error: string } {
  const lines: JournalLine[] = [];
  for (const component of Object.keys(TAX_ROLE_BY_COMPONENT) as Array<
    keyof typeof TAX_ROLE_BY_COMPONENT
  >) {
    const amount = components[component];
    if (amount <= 0) continue;
    const role = TAX_ROLE_BY_COMPONENT[component];
    const account = resolveAccount(ctx, role);
    if (!account) return { error: `Cannot resolve role ${role}` };
    lines.push({
      id: bootstrapJournalLineId(sourceType, sourceId, component),
      journalId,
      accountId: account.id,
      customerId: null,
      dr: direction === "debit" ? amount : 0,
      cr: direction === "credit" ? amount : 0,
      narration: null,
    });
  }
  return lines;
}

function buildTdsReceivableLine(
  ctx: JournalBuildContext,
  components: OutputTaxComponents,
  journalId: string,
  sourceType: "invoice" | "debit-note",
  sourceId: string,
): { line: JournalLine | null } | { error: string } {
  if (components.tdsReceivable <= 0) return { line: null };
  const account = resolveAccount(ctx, "TDS_RECEIVABLE");
  if (!account) return { error: "Cannot resolve role TDS_RECEIVABLE" };
  return {
    line: {
      id: bootstrapJournalLineId(sourceType, sourceId, "tds"),
      journalId,
      accountId: account.id,
      customerId: null,
      dr: components.tdsReceivable,
      cr: 0,
      narration: null,
    },
  };
}

// ── Builders ──────────────────────────────────────────────────────────────────

/**
 * Build the journal for an invoice creation event.
 *
 * SALES_REVENUE resolves at company level (Layer 2 Item override is
 *     wired but seed invoices have no line items to drive it).
 *   - AR resolves with CUSTOMER override when the invoice's customer has
 *     an `arAccountId` mapping.
 */
export function buildInvoiceJournal(
  invoice: Invoice,
  ctx: JournalBuildContext,
  customerId?: string,
): JournalBuildResult | { error: string } {
  if (invoice.accountingHoldReason) return { error: invoice.accountingHoldReason };
  const arAccount = resolveAccount(ctx, "AR", customerId ? "CUSTOMER" : null, customerId ?? null);
  const revenueAccount = resolveAccount(ctx, "SALES_REVENUE");

  if (!arAccount) return { error: "Cannot resolve role AR" };
  if (!revenueAccount) return { error: "Cannot resolve role SALES_REVENUE" };

  const taxes = deriveOutputTax({
    amount: invoice.invAmt,
    taxBreakdown: invoice.docData?.taxBreakdown,
    gstAmount: invoice.gstAmount,
    interstate: invoice.interstate,
  });
  const journalId = bootstrapJournalId("invoice", invoice.id);
  const date = toIsoDate(invoice.date);
  const taxLines = buildOutputTaxLines(ctx, taxes, journalId, "invoice", invoice.id, "credit");
  if ("error" in taxLines) return taxLines;
  const tdsResult = buildTdsReceivableLine(ctx, taxes, journalId, "invoice", invoice.id);
  if ("error" in tdsResult) return tdsResult;

  const journal: Journal = {
    id: journalId,
    journalNumber: formatJournalNumber(ctx.seq),
    date,
    sourceType: "invoice",
    sourceId: invoice.id,
    narration: `Being goods sold to ${invoice.customerName} vide ${invoice.number}`,
    createdAt: ctx.createdAt ?? new Date().toISOString(),
    createdBy: ctx.createdBy ?? "System",
    triggerSource: ctx.triggerSource ?? "invoice-create",
  };

  const lines: JournalLine[] = [
    {
      id: bootstrapJournalLineId("invoice", invoice.id, "ar"),
      journalId,
      accountId: arAccount.id,
      customerId: customerId ?? null,
      dr: invoice.invAmt,
      cr: 0,
      narration: null,
    },
    ...(tdsResult.line ? [tdsResult.line] : []),
    {
      id: bootstrapJournalLineId("invoice", invoice.id, "rev"),
      journalId,
      accountId: revenueAccount.id,
      customerId: null,
      dr: 0,
      cr: taxes.base,
      narration: null,
    },
    ...taxLines,
  ];

  return { journal, lines };
}

/**
 * Build the journal for a credit note creation event.
 *
 *   Dr SALES_RETURN
 *   Dr GST_OUTPUT_*  (reverses the original output tax components)
 *   Cr AR
 */
export function buildCreditNoteJournal(
  cn: CreditNote,
  ctx: JournalBuildContext,
  customerId?: string,
): JournalBuildResult | { error: string } {
  if (cn.accountingHoldReason) return { error: cn.accountingHoldReason };
  const arAccount = resolveAccount(ctx, "AR", customerId ? "CUSTOMER" : null, customerId ?? null);
  const returnAccount = resolveAccount(ctx, "SALES_RETURN");

  if (!arAccount) return { error: "Cannot resolve role AR" };
  if (!returnAccount) return { error: "Cannot resolve role SALES_RETURN" };

  const taxes = deriveOutputTax({
    amount: cn.amount,
    taxBreakdown: cn.taxBreakdown,
    gstAmount: cn.gstAmount,
    interstate: cn.interstate,
  });
  const journalId = bootstrapJournalId("credit-note", cn.id);
  const date = toIsoDate(cn.date);
  const taxLines = buildOutputTaxLines(ctx, taxes, journalId, "credit-note", cn.id, "debit");
  if ("error" in taxLines) return taxLines;

  const journal: Journal = {
    id: journalId,
    journalNumber: formatJournalNumber(ctx.seq),
    date,
    sourceType: "credit-note",
    sourceId: cn.id,
    narration: `Being credit note issued to ${cn.customerName} vide ${cn.number}`,
    createdAt: ctx.createdAt ?? new Date().toISOString(),
    createdBy: ctx.createdBy ?? "System",
    triggerSource: ctx.triggerSource ?? "credit-note-create",
  };

  const lines: JournalLine[] = [
    {
      id: bootstrapJournalLineId("credit-note", cn.id, "ret"),
      journalId,
      accountId: returnAccount.id,
      customerId: null,
      dr: taxes.base,
      cr: 0,
      narration: null,
    },
    ...taxLines,
    {
      id: bootstrapJournalLineId("credit-note", cn.id, "ar"),
      journalId,
      accountId: arAccount.id,
      customerId: customerId ?? null,
      dr: 0,
      cr: cn.amount,
      narration: null,
    },
  ];

  return { journal, lines };
}

/** Debit notes follow the same pattern as invoices (positive AR + GST). */
export function buildDebitNoteJournal(
  dn: DebitNote,
  ctx: JournalBuildContext,
  customerId?: string,
): JournalBuildResult | { error: string } {
  const arAccount = resolveAccount(ctx, "AR", customerId ? "CUSTOMER" : null, customerId ?? null);
  const revenueAccount = resolveAccount(ctx, "SALES_REVENUE");

  if (!arAccount) return { error: "Cannot resolve role AR" };
  if (!revenueAccount) return { error: "Cannot resolve role SALES_REVENUE" };

  const taxes = deriveOutputTax({
    amount: dn.invAmt,
    taxBreakdown: dn.docData?.taxBreakdown,
    gstAmount: dn.gstAmount,
    interstate: dn.interstate,
  });
  const journalId = bootstrapJournalId("debit-note", dn.id);
  const date = toIsoDate(dn.date);
  const taxLines = buildOutputTaxLines(ctx, taxes, journalId, "debit-note", dn.id, "credit");
  if ("error" in taxLines) return taxLines;
  const tdsResult = buildTdsReceivableLine(ctx, taxes, journalId, "debit-note", dn.id);
  if ("error" in tdsResult) return tdsResult;

  const journal: Journal = {
    id: journalId,
    journalNumber: formatJournalNumber(ctx.seq),
    date,
    sourceType: "debit-note",
    sourceId: dn.id,
    narration: `Being debit note raised on ${dn.customerName} vide ${dn.number}`,
    createdAt: ctx.createdAt ?? new Date().toISOString(),
    createdBy: ctx.createdBy ?? "System",
    triggerSource: ctx.triggerSource ?? "debit-note-create",
  };

  const lines: JournalLine[] = [
    {
      id: bootstrapJournalLineId("debit-note", dn.id, "ar"),
      journalId,
      accountId: arAccount.id,
      customerId: customerId ?? null,
      dr: dn.invAmt,
      cr: 0,
      narration: null,
    },
    ...(tdsResult.line ? [tdsResult.line] : []),
    {
      id: bootstrapJournalLineId("debit-note", dn.id, "rev"),
      journalId,
      accountId: revenueAccount.id,
      customerId: null,
      dr: 0,
      cr: taxes.base,
      narration: null,
    },
    ...taxLines,
  ];

  return { journal, lines };
}

/**
 * Build the journal for a payment receipt (unidentified — pre-allocation).
 *
 *   Dr UNIDENTIFIED_RECEIPTS  (we don't seed real bank sub-accounts in Phase 1
 *                              so the bank/PG leg is collapsed into the
 *                              unidentified pool; Phase 6 will add per-bank
 *                              sub-ledgers and split this leg properly.)
 *   Cr AR
 *
 * For Phase 1 bootstrap we treat all seed receipts as already allocated to
 * their named customer, giving us realistic AR movement. Real receipts pre
 * cash-application would show Dr Bank / Cr Unidentified — that's Phase 3.
 */
export function buildReceiptJournal(
  receipt: Receipt,
  ctx: JournalBuildContext,
  customerId?: string,
): JournalBuildResult | { error: string } {
  const arAccount = resolveAccount(ctx, "AR", customerId ? "CUSTOMER" : null, customerId ?? null);
  const unidentified = resolveAccount(ctx, "UNIDENTIFIED_RECEIPTS");

  if (!arAccount) return { error: "Cannot resolve role AR" };
  if (!unidentified) return { error: "Cannot resolve role UNIDENTIFIED_RECEIPTS" };

  const journalId = bootstrapJournalId("receipt", receipt.id);
  const date = toIsoDate(receipt.transactionDate);

  const journal: Journal = {
    id: journalId,
    journalNumber: formatJournalNumber(ctx.seq),
    date,
    sourceType: "receipt",
    sourceId: receipt.id,
    narration: `Being amount received from ${receipt.customerName} vide ${receipt.reference}`,
    createdAt: ctx.createdAt ?? new Date().toISOString(),
    createdBy: ctx.createdBy ?? "System",
    triggerSource: ctx.triggerSource ?? "receipt-create",
  };

  const lines: JournalLine[] = [
    {
      id: bootstrapJournalLineId("receipt", receipt.id, "unid"),
      journalId,
      accountId: unidentified.id,
      customerId: null,
      dr: receipt.amount,
      cr: 0,
      narration: null,
    },
    {
      id: bootstrapJournalLineId("receipt", receipt.id, "ar"),
      journalId,
      accountId: arAccount.id,
      customerId: customerId ?? null,
      dr: 0,
      cr: receipt.amount,
      narration: null,
    },
  ];

  return { journal, lines };
}

/**
 * Build the journal for an invoice write-off.
 *
 *   Dr BAD_DEBT_EXPENSE
 *   Cr AR
 */
export function buildWriteOffJournal(
  invoice: Pick<Invoice, "id" | "date" | "customerName" | "number">,
  amount: number,
  ctx: JournalBuildContext,
  customerId?: string,
): JournalBuildResult | { error: string } {
  const arAccount = resolveAccount(ctx, "AR", customerId ? "CUSTOMER" : null, customerId ?? null);
  const badDebt = resolveAccount(ctx, "BAD_DEBT_EXPENSE");

  if (!arAccount) return { error: "Cannot resolve role AR" };
  if (!badDebt) return { error: "Cannot resolve role BAD_DEBT_EXPENSE" };

  const journalId = bootstrapJournalId("write-off", invoice.id);
  const date = toIsoDate(invoice.date);

  const journal: Journal = {
    id: journalId,
    journalNumber: formatJournalNumber(ctx.seq),
    date,
    sourceType: "write-off",
    sourceId: invoice.id,
    narration: `Being bad debt written off for ${invoice.customerName} vide ${invoice.number}`,
    createdAt: ctx.createdAt ?? new Date().toISOString(),
    createdBy: ctx.createdBy ?? "System",
    triggerSource: ctx.triggerSource ?? "write-off",
  };

  const lines: JournalLine[] = [
    {
      id: bootstrapJournalLineId("write-off", invoice.id, "bad"),
      journalId,
      accountId: badDebt.id,
      customerId: null,
      dr: amount,
      cr: 0,
      narration: null,
    },
    {
      id: bootstrapJournalLineId("write-off", invoice.id, "ar"),
      journalId,
      accountId: arAccount.id,
      customerId: customerId ?? null,
      dr: 0,
      cr: amount,
      narration: null,
    },
  ];

  return { journal, lines };
}

// ── Balance helpers ───────────────────────────────────────────────────────────

/**
 * Compute the balance of a single account from its journal lines, signed by
 * the account's normal balance:
 *   - DEBIT-normal: balance = totalDr − totalCr
 *   - CREDIT-normal: balance = totalCr − totalDr
 *   - VARIABLE: returns totalDr − totalCr (caller interprets the sign).
 */
export function computeAccountBalance(account: Account, lines: JournalLine[]): number {
  let totalDr = 0;
  let totalCr = 0;
  for (const line of lines) {
    if (line.accountId !== account.id) continue;
    totalDr += line.dr;
    totalCr += line.cr;
  }
  if (account.normalBalance === "DEBIT") return round2(totalDr - totalCr);
  if (account.normalBalance === "CREDIT") return round2(totalCr - totalDr);
  return round2(totalDr - totalCr);
}

/**
 * Compute the balance for an account and (optionally) all its descendants.
 * Used by "View Transactions" with the `Show child accounts` toggle on.
 */
export function computeAccountBalanceWithChildren(
  accountId: string,
  chartOfAccounts: Account[],
  lines: JournalLine[],
): number {
  const root = chartOfAccounts.find((a) => a.id === accountId);
  if (!root) return 0;

  const descendants = collectDescendants(accountId, chartOfAccounts);
  const accounts = [root, ...descendants];

  let total = 0;
  for (const a of accounts) {
    total += computeAccountBalance(a, lines);
  }
  return round2(total);
}

export function collectDescendants(accountId: string, accounts: Account[]): Account[] {
  const out: Account[] = [];
  const queue: string[] = [accountId];
  while (queue.length) {
    const current = queue.shift() as string;
    for (const a of accounts) {
      if (a.parentId === current) {
        out.push(a);
        queue.push(a.id);
      }
    }
  }
  return out;
}

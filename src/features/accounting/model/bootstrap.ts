/**
 * Bootstrap journal generation for the seed dataset.
 *
 * Runs once at AppContext init: walks the initial Invoices, Credit Notes,
 * Debit Notes, and Receipts, calls the corresponding builder for each, and
 * accumulates a balanced journal log. Output feeds the lazy initializers for
 * the `journals` and `journalLines` state slices.
 *
 * Phase 1 only seeds the most common transaction types. Advances, PDC,
 * security deposits, and PG settlements are deferred — they'll come in with
 * their respective UI flows in later phases.
 */

import type { Account, AccountRoleMapping, Journal, JournalLine, JournalError } from "../types";
import type { Invoice } from "../../sales/index";
import type { CreditNote } from "../../sales/index";
import type { DebitNote } from "../../sales/index";
import type { Receipt } from "../../sales/index";
import {
  buildCreditNoteJournal,
  buildDebitNoteJournal,
  buildInvoiceJournal,
  buildReceiptJournal,
  buildWriteOffJournal,
  type JournalBuildContext,
} from "../engine";

export interface BootstrapInputs {
  chartOfAccounts: Account[];
  accountRoleMappings: AccountRoleMapping[];
  invoices: Invoice[];
  creditNotes: CreditNote[];
  debitNotes: DebitNote[];
  receipts: Receipt[];
  /**
   * Optional: customer ID lookup by name. Used to thread CUSTOMER-dimension
   * AR overrides through to the resolver. The seed datasets only carry
   * customer NAMES, not IDs — so we accept a lookup the caller provides.
   * When omitted, AR resolves at company level for every line.
   */
  customerIdByName?: Map<string, string>;
}

export interface BootstrapOutputs {
  journals: Journal[];
  journalLines: JournalLine[];
  errors: JournalError[];
}

export function bootstrapJournals(inputs: BootstrapInputs): BootstrapOutputs {
  const {
    chartOfAccounts,
    accountRoleMappings,
    invoices,
    creditNotes,
    debitNotes,
    receipts,
    customerIdByName,
  } = inputs;

  const journals: Journal[] = [];
  const journalLines: JournalLine[] = [];
  const errors: JournalError[] = [];

  let seq = 1;
  const baseCtx = {
    chartOfAccounts,
    accountRoleMappings,
    createdBy: "System",
    triggerSource: "bootstrap",
    createdAt: new Date().toISOString(),
  };

  const lookupCustomerId = (name: string): string | undefined => customerIdByName?.get(name);

  // Invoices — skip drafts and voids (no accounting impact yet).
  for (const inv of invoices) {
    if (inv.invoiceStatus === "Draft" || inv.invoiceStatus === "Void") continue;
    const ctx: JournalBuildContext = { ...baseCtx, seq };
    const result = buildInvoiceJournal(inv, ctx, lookupCustomerId(inv.customerName));
    if ("error" in result) {
      errors.push(makeError("invoice", inv.id, result.error));
      continue;
    }
    journals.push(result.journal);
    journalLines.push(...result.lines);
    seq += 1;

    // Write-off as a separate journal when flagged.
    const writtenOffAmount = inv.writtenOffAmount ?? Math.max(0, inv.invAmt - inv.paidAmt);
    if (inv.writtenOff && writtenOffAmount > 0) {
      const woCtx: JournalBuildContext = { ...baseCtx, seq };
      const woResult = buildWriteOffJournal(
        inv,
        writtenOffAmount,
        woCtx,
        lookupCustomerId(inv.customerName),
      );
      if ("error" in woResult) {
        errors.push(makeError("write-off", inv.id, woResult.error));
      } else {
        journals.push(woResult.journal);
        journalLines.push(...woResult.lines);
        seq += 1;
      }
    }
  }

  // Credit notes — skip drafts and voids.
  for (const cn of creditNotes) {
    if (cn.status === "Draft" || cn.status === "Void") continue;
    const ctx: JournalBuildContext = { ...baseCtx, seq };
    const result = buildCreditNoteJournal(cn, ctx, lookupCustomerId(cn.customerName));
    if ("error" in result) {
      errors.push(makeError("credit-note", cn.id, result.error));
      continue;
    }
    journals.push(result.journal);
    journalLines.push(...result.lines);
    seq += 1;
  }

  // Debit notes — skip drafts and voids.
  for (const dn of debitNotes) {
    if (dn.debitNoteStatus === "Draft" || dn.debitNoteStatus === "Void") continue;
    const ctx: JournalBuildContext = { ...baseCtx, seq };
    const result = buildDebitNoteJournal(dn, ctx, lookupCustomerId(dn.customerName));
    if ("error" in result) {
      errors.push(makeError("debit-note", dn.id, result.error));
      continue;
    }
    journals.push(result.journal);
    journalLines.push(...result.lines);
    seq += 1;

    const writtenOffAmount = dn.writtenOffAmount ?? Math.max(0, dn.invAmt - dn.paidAmt);
    if (dn.writtenOff && writtenOffAmount > 0) {
      const woCtx: JournalBuildContext = { ...baseCtx, seq };
      const woResult = buildWriteOffJournal(
        dn,
        writtenOffAmount,
        woCtx,
        lookupCustomerId(dn.customerName),
      );
      if ("error" in woResult) {
        errors.push(makeError("write-off", dn.id, woResult.error));
      } else {
        journals.push(woResult.journal);
        journalLines.push(...woResult.lines);
        seq += 1;
      }
    }
  }

  // Receipts — skip drafts and voids.
  for (const rcpt of receipts) {
    if (rcpt.status === "Draft" || rcpt.status === "Void") continue;
    const ctx: JournalBuildContext = { ...baseCtx, seq };
    const result = buildReceiptJournal(rcpt, ctx, lookupCustomerId(rcpt.customerName));
    if ("error" in result) {
      errors.push(makeError("receipt", rcpt.id, result.error));
      continue;
    }
    journals.push(result.journal);
    journalLines.push(...result.lines);
    seq += 1;
  }

  return { journals, journalLines, errors };
}

function makeError(
  sourceType: JournalError["sourceType"],
  sourceId: string,
  message: string,
): JournalError {
  return {
    id: `je_${sourceType}_${sourceId}`,
    sourceType,
    sourceId,
    message,
    timestamp: new Date().toISOString(),
  };
}

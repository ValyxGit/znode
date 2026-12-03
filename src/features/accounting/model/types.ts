// ── Chart of Accounts ─────────────────────────────────────────────────────────

export type AccountType = "ASSET" | "LIABILITY" | "EQUITY" | "REVENUE" | "EXPENSE";

export type AccountSubType =
  // ASSET
  | "Current Assets"
  | "Cash & Equivalents"
  | "Tax Assets"
  // LIABILITY
  | "Tax Liabilities"
  | "Other Current Liabilities"
  // EQUITY
  | "Equity"
  // REVENUE
  | "Operating Income"
  | "Other Income"
  // EXPENSE
  | "Financial Expense"
  | "Admin Expense"
  | "Other Expense";

export type NormalBalance = "DEBIT" | "CREDIT" | "VARIABLE";

export const SUB_TYPES_BY_TYPE: Record<AccountType, AccountSubType[]> = {
  ASSET: ["Current Assets", "Cash & Equivalents", "Tax Assets"],
  LIABILITY: ["Tax Liabilities", "Other Current Liabilities"],
  EQUITY: ["Equity"],
  REVENUE: ["Operating Income", "Other Income"],
  EXPENSE: ["Financial Expense", "Admin Expense", "Other Expense"],
};

export interface Account {
  id: string;
  /**
   * Unique per company. Default codes (1100, 2100.01, …) cannot be edited.
   * Stored as a string so leading zeros and dotted sub-account notation
   * (e.g. "2100.01") are preserved exactly. Do not parse to number.
   */
  code: string;
  name: string;
  type: AccountType;
  subType: AccountSubType;
  normalBalance: NormalBalance;
  /** null = top-level account; non-null = sub-ledger under parentId. */
  parentId: string | null;
  /** System-computed. 0 = root. Max 3 (enforced on create/edit). */
  depth: number;
  /** Optional ISO currency code. If set, account only accepts that currency. */
  currency?: string;
  /** Only meaningful for descendants of 1200. Controls "Received Into" pickers. */
  isBankAccount: boolean;
  openingBalanceDr?: number;
  openingBalanceCr?: number;
  /** ISO date — migration date. */
  openingBalanceDate?: string;
  isActive: boolean;
  /** True for the 22 default seeded accounts. Name/code/type read-only. */
  isDefault: boolean;
  description?: string;
}

// ── Role → Account Mapping ────────────────────────────────────────────────────

/**
 * System-defined roles. Users cannot create or rename roles — they can only
 * change which Account a role resolves to. The journal engine references
 * roles, never account codes, so renaming or restructuring the COA never
 * breaks journal generation.
 */
export type Role =
  | "AR"
  | "PAYMENT_GATEWAY"
  | "SALES_REVENUE"
  | "SALES_RETURN"
  | "GST_OUTPUT_CGST"
  | "GST_OUTPUT_SGST"
  | "GST_OUTPUT_IGST"
  | "GST_OUTPUT_UTGST"
  | "CESS_OUTPUT"
  | "UNIDENTIFIED_RECEIPTS"
  | "TDS_RECEIVABLE"
  | "INPUT_GST"
  | "UNEARNED_REVENUE"
  | "SECURITY_DEPOSIT"
  | "PDC_INSTRUMENTS"
  | "BAD_DEBT_EXPENSE"
  | "BANK_CHARGES"
  | "FX_GAIN_LOSS"
  | "OTHER_INCOME"
  | "OPENING_BALANCE_OFFSET";

export const ALL_ROLES: Role[] = [
  "AR",
  "PAYMENT_GATEWAY",
  "SALES_REVENUE",
  "SALES_RETURN",
  "GST_OUTPUT_CGST",
  "GST_OUTPUT_SGST",
  "GST_OUTPUT_IGST",
  "GST_OUTPUT_UTGST",
  "CESS_OUTPUT",
  "UNIDENTIFIED_RECEIPTS",
  "TDS_RECEIVABLE",
  "INPUT_GST",
  "UNEARNED_REVENUE",
  "SECURITY_DEPOSIT",
  "PDC_INSTRUMENTS",
  "BAD_DEBT_EXPENSE",
  "BANK_CHARGES",
  "FX_GAIN_LOSS",
  "OTHER_INCOME",
  "OPENING_BALANCE_OFFSET",
];

export const ROLE_DESCRIPTIONS: Record<Role, string> = {
  AR: "Every transaction involving customer receivables",
  PAYMENT_GATEWAY: "Gateway collection (Dr), gateway settlement (Cr)",
  SALES_REVENUE: "Invoice creation, debit notes",
  SALES_RETURN: "Credit notes",
  GST_OUTPUT_CGST: "Intrastate invoice/CN/DN/advance — CGST component",
  GST_OUTPUT_SGST: "Intrastate invoice/CN/DN/advance — SGST component",
  GST_OUTPUT_IGST: "Interstate invoice/CN/DN/advance — IGST component",
  GST_OUTPUT_UTGST: "Union Territory invoice/CN/DN/advance — UTGST component",
  CESS_OUTPUT: "Cess component of invoice tax",
  UNIDENTIFIED_RECEIPTS: "Payment receipt — bank and gateway",
  TDS_RECEIVABLE: "Bill-wise TDS application",
  INPUT_GST: "GST on gateway fees (ITC)",
  UNEARNED_REVENUE: "Advance receipts",
  SECURITY_DEPOSIT: "Security deposit receipt",
  PDC_INSTRUMENTS: "PDC receipt, deposit, dishonour",
  BAD_DEBT_EXPENSE: "Write-off",
  BANK_CHARGES: "Gateway fees on settlement",
  FX_GAIN_LOSS: "FX payment",
  OTHER_INCOME: "Reimbursements, non-operating receipts",
  OPENING_BALANCE_OFFSET: "Opening balance journals",
};

/** The dimension layers a role can be resolved by. Layer 1 (TAX_RATE) is Phase 2. */
export type MappingDimension = "TAX_RATE" | "ITEM" | "CUSTOMER";

export interface AccountRoleMapping {
  id: string;
  role: Role;
  /** FK to Account.id. Must be a leaf account at write time. */
  accountId: string;
  /** null = company-level default (always present, one per role). */
  dimension: MappingDimension | null;
  /** ID of the tax rate, item, or customer when dimension is non-null. */
  dimensionId: string | null;
}

// ── Journals ──────────────────────────────────────────────────────────────────

export type JournalSourceType =
  | "invoice"
  | "credit-note"
  | "debit-note"
  | "receipt"
  | "write-off"
  | "pdc-receipt"
  | "pdc-deposit"
  | "pdc-bounce"
  | "pg-settlement"
  | "advance-receipt"
  | "advance-application"
  | "security-deposit"
  | "manual"
  | "opening-balance";

export interface Journal {
  id: string;
  /** Human-readable identifier — `JNL-XXXX`. */
  journalNumber: string;
  /** ISO date — accounting date, not creation timestamp. */
  date: string;
  sourceType: JournalSourceType;
  /** ID of the originating document (invoice id, receipt id, etc.). */
  sourceId: string;
  narration: string;
  /** ISO datetime — when the journal was generated. */
  createdAt: string;
  /** Named user, or "System" when generated by the engine. */
  createdBy: string;
  /** Only populated when createdBy === "System" (e.g. "invoice-create", "webhook"). */
  triggerSource: string | null;
}

export interface JournalLine {
  id: string;
  journalId: string;
  accountId: string;
  /** Required when the line touches an AR account; otherwise null. */
  customerId: string | null;
  /** Exactly one of dr / cr is > 0 on any given line. */
  dr: number;
  cr: number;
  narration: string | null;
}

/**
 * Recorded when the engine fails to generate a journal for a transaction
 * (e.g. role mapped to a non-leaf or inactive account). The underlying
 * transaction still commits — accounting is best-effort in Phase 1.
 */
export interface JournalError {
  id: string;
  sourceType: JournalSourceType;
  sourceId: string;
  message: string;
  /** ISO datetime. */
  timestamp: string;
}

// ── Company Settings — onboarding / migration state ──────────────────────────

/**
 * Company-level accounting configuration. Drives the Onboarding wizard and
 * the activation state of the double-entry module. A fresh org starts with
 * `onboardingComplete = false`; the wizard sets `migrationDate` and posts
 * locked OPENING_BALANCE journals on activation.
 */
export interface CompanySettings {
  /**
   * ISO date marking the cut-over from "pre-accounting" to live double-entry.
   * All opening-balance journals are dated to this. Transactions on or
   * before this date are read-only "pre-accounting records" with no journals.
   * `null` until the user picks one in the wizard.
   */
  migrationDate: string | null;
  /**
   * True once the user clicks "Confirm and Activate" in the final step. While
   * false, the wizard remains the entry point from Company Settings and the
   * journal engine should skip auto-generation for new transactions (so we
   * don't double-count once opening balances post).
   */
  onboardingComplete: boolean;
  /**
   * Distinguishes which activation flow the user ran. "new" means the
   * Onboarding wizard (Phase 1A); "existing" means the one-time Migration
   * wizard (Phase 1B). Display copy and the "Pre-Accounting Record" badge
   * only apply when migration mode is "existing".
   */
  migrationMode: "new" | "existing" | null;
  /**
   * GST liability the user has already paid to the government as of the
   * migration date. Captured on the confirmation step. Posted as
   * `Dr 2100 / Cr 3000` so 2100 only shows the unpaid portion.
   */
  gstPaidThroughMigration: number;
}

// ── Legacy Ledger Migration (Phase 1B) ───────────────────────────────────────

/**
 * A "legacy ledger" represents a balance a customer brings over from their
 * previous accounting system (Tally, Zoho Books, Excel, etc.). The
 * one-time-migration wizard asks the user to map each legacy ledger onto a
 * leaf account in the new chart of accounts; the legacy ledger's closing
 * balance then rolls into that account's opening balance and the legacy
 * row is "retired".
 *
 * Legacy ledgers do NOT post live journals — they exist only as input to
 * the migration wizard. After activation they're displayed read-only on
 * the Cash Application → Legacy Ledger page (data cut-off = migration date).
 */
export interface LegacyLedger {
  id: string;
  /** Free-form ledger name from the previous system. */
  name: string;
  /** Where the row originated — drives the "Source" column copy. */
  source: "Tally" | "Zoho Books" | "QuickBooks" | "Excel" | "Other";
  /** Closing balance in base currency as of the migration date. */
  closingBalance: number;
  /** "Dr" when this ledger has a debit balance (Asset, Expense, AR), "Cr"
   *  for liabilities, equity, revenue, and customer-credit balances. */
  side: "Dr" | "Cr";
  /** Optional CoA leaf account suggested by the system. Used as a default
   *  in the mapping step. User can override. */
  suggestedAccountId?: string;
  /** True after the migration wizard has run — locks the row from edits. */
  retired: boolean;
}

/**
 * Bank-account model + seed data for PRD #20 "Configurable display bank
 * account for documents".
 *
 * Bank accounts are onboarded by Valyx (the user emails statements — there
 * is no self-serve add), so this model is about *presentation and control*
 * rather than creation: which account a document prints, what exactly gets
 * printed for it, and whether the daily pull is still running.
 *
 * Kept out of component files so those only export React components
 * (react-refresh/only-export-components).
 */

/* ── Types ─────────────────────────────────────────────────────── */

/** A named routing identifier — SWIFT / BIC / IBAN / Sort Code / BSB … */
export interface RoutingCode {
  id: string;
  name: string;
  code: string;
}

/**
 * Fields a document display line can bind to. Routing codes are addressed
 * dynamically as `routing:<routingCodeId>` so adding a SWIFT code makes it
 * immediately available to the display format.
 */
export type DisplayFieldKey =
  | "beneficiaryName"
  | "accountNumber"
  | "ifscCode"
  | "bankName"
  | "alias"
  | "description"
  | "currency"
  | `routing:${string}`;

/** One printed line: which field, and the label printed beside its value. */
export interface DisplayLine {
  id: string;
  field: DisplayFieldKey;
  /** Editable — defaults to the field's own name. */
  label: string;
}

export type BankAccountStatus = "Active" | "Inactive";

/** Outcome of the daily ext-ba pull, surfaced on the Integrations page. */
export interface BankPullStatus {
  /** When the pull last ran, successful or not. */
  lastAttemptAt: string;
  ok: boolean;
  /** Present when `ok` is false — e.g. "No data found". */
  error?: string;
  /** Successful pull with no new rows, with the reason returned by ingestion. */
  noChangesReason?: string;
  /** Last attempt that actually succeeded. Shown alongside an error. */
  lastSuccessAt: string;
}

export interface BankAccount {
  id: string;
  /* ── Read-only (owned by the statement feed) ── */
  bankName: string;
  /**
   * String, never a number — leading zeros are significant in Indian
   * account numbers and must survive round-tripping.
   */
  accountNumber: string;
  currency: string;
  /** The value printed in the BAT "Bank" column — joins transactions to this account. */
  batLabel: string;
  /**
   * Optional logo-domain override. Normally derived from the IFSC prefix
   * (see `bankLogoDomain`); set this for the long tail the map misses.
   */
  domain?: string;

  /* ── Editable ── */
  /** Defaults to whatever the alias field held at import time. */
  beneficiaryName: string;
  /** Defaults to beneficiaryName; user may diverge it. */
  alias: string;
  /** Free text explaining what this account is for. */
  description: string;
  /** Shown whenever currency is INR. Displayed, but never required. */
  ifscCode: string;
  /** Max 5 — enforced by the edit panel. */
  routingCodes: RoutingCode[];
  /** Max 10 lines — enforced by the edit panel. */
  displayFormat: DisplayLine[];

  /** Missing on older local records means the existing emailed statement feed. */
  ingestionMethod?: "email-file" | "api";
  /** From address captured from the incoming bank statement email. */
  statementSenderEmail?: string;
  /** Display name captured from the statement email sender. */
  statementSenderName?: string;
  status: BankAccountStatus;
  pull: BankPullStatus;
}

/* ── Helpers ───────────────────────────────────────────────────── */

export const MAX_ROUTING_CODES = 5;

export const MAX_DISPLAY_LINES = 10;

/**
 * PRD: the slicer shows the bank name with a trailing "Bank" / "Bank LTD"
 * dropped — "ICICI Bank LTD" reads as "ICICI". Case-insensitive and
 * punctuation-tolerant so "Bank Ltd." works too.
 */
export function stripBankSuffix(name: string): string {
  return name.replace(/\s+bank(\s+ltd\.?)?\.?$/i, "").trim() || name;
}

/** Slicer label — short bank name plus the account tail to disambiguate. */
export function bankSlicerLabel(account: BankAccount): string {
  return `${stripBankSuffix(account.bankName)} · ${account.accountNumber.slice(-4)}`;
}

/** Human name for a display field, used for chips and default labels. */
export function displayFieldName(field: DisplayFieldKey, account: BankAccount): string {
  if (field.startsWith("routing:")) {
    const rc = account.routingCodes.find((r) => `routing:${r.id}` === field);
    return rc?.name || "Routing code";
  }
  const names: Record<string, string> = {
    beneficiaryName: "Beneficiary name",
    accountNumber: "Account number",
    ifscCode: "IFSC Code",
    bankName: "Bank name",
    alias: "Alias",
    description: "Description",
    currency: "Currency",
  };
  return names[field] ?? field;
}

/** Resolve a display field to its actual value on the account. */
export function displayFieldValue(field: DisplayFieldKey, account: BankAccount): string {
  if (field.startsWith("routing:")) {
    return account.routingCodes.find((r) => `routing:${r.id}` === field)?.code ?? "";
  }
  const values: Record<string, string> = {
    beneficiaryName: account.beneficiaryName,
    accountNumber: account.accountNumber,
    ifscCode: account.ifscCode,
    bankName: account.bankName,
    alias: account.alias,
    description: account.description,
    currency: account.currency,
  };
  return values[field] ?? "";
}

/** Every field this account can print, in menu order. */
export function availableDisplayFields(account: BankAccount): DisplayFieldKey[] {
  const base: DisplayFieldKey[] = ["beneficiaryName", "accountNumber", "bankName"];
  if (account.currency === "INR") base.push("ifscCode");
  base.push("alias", "description", "currency");
  return [...base, ...account.routingCodes.map((r) => `routing:${r.id}` as DisplayFieldKey)];
}

/**
 * PRD default display format: Beneficiary name, Account number, IFSC Code
 * (INR only), Bank name.
 */
export function defaultDisplayFormat(currency: string): DisplayLine[] {
  const lines: DisplayLine[] = [
    { id: "dl_ben", field: "beneficiaryName", label: "Beneficiary name" },
    { id: "dl_acc", field: "accountNumber", label: "Account number" },
  ];
  if (currency === "INR") lines.push({ id: "dl_ifsc", field: "ifscCode", label: "IFSC Code" });
  lines.push({ id: "dl_bank", field: "bankName", label: "Bank name" });
  return lines;
}

/* ── Logos ─────────────────────────────────────────────────────── */

/**
 * Four-character bank code → website domain.
 *
 * Both identifiers we hold expose the same key: the first four characters
 * of an Indian IFSC are the bank code, and so are the first four of a
 * SWIFT/BIC. One map therefore covers domestic and international accounts,
 * and no logo image is stored anywhere — we resolve a domain and let the
 * favicon service serve the mark.
 */
const BANK_CODE_DOMAINS: Record<string, string> = {
  /* ── India (IFSC prefixes; most double as SWIFT bank codes) ── */
  AIRP: "airtel.in",
  AUBL: "aubank.in",
  BARB: "bankofbaroda.in",
  BDBL: "bandhanbank.com",
  BKID: "bankofindia.co.in",
  CBIN: "centralbankofindia.co.in",
  CNRB: "canarabank.com",
  ESFB: "equitasbank.com",
  FDRL: "federalbank.co.in",
  HDFC: "hdfcbank.com",
  ICIC: "icicibank.com",
  IDFB: "idfcfirstbank.com",
  IDIB: "indianbank.in",
  INDB: "indusind.com",
  IOBA: "iob.in",
  KARB: "karnatakabank.com",
  KKBK: "kotak.com",
  MAHB: "bankofmaharashtra.in",
  PUNB: "pnbindia.in",
  PYTM: "paytmbank.com",
  RATN: "rblbank.com",
  SBIN: "sbi.co.in",
  SIBL: "southindianbank.com",
  UBIN: "unionbankofindia.co.in",
  UTIB: "axisbank.com",
  YESB: "yesbank.in",

  /* ── International (SWIFT/BIC bank codes) ── */
  ABNA: "abnamro.com",
  ANZB: "anz.com",
  BARC: "barclays.co.uk",
  BBVA: "bbva.com",
  BCIT: "intesasanpaolo.com",
  BKCH: "boc.cn",
  BNPA: "bnpparibas.com",
  BOFA: "bankofamerica.com",
  BOTK: "mufg.jp",
  BSCH: "santander.com",
  CHAS: "jpmorganchase.com",
  CITI: "citibank.com",
  COBA: "commerzbank.com",
  CTBA: "commbank.com.au",
  DABA: "danskebank.com",
  DBSS: "dbs.com",
  DEUT: "db.com",
  DNBA: "dnb.no",
  EBIL: "emiratesnbd.com",
  FGBM: "bankfab.com",
  HAND: "handelsbanken.com",
  HSBC: "hsbc.com",
  INGB: "ing.com",
  LOYD: "lloydsbank.com",
  MIDL: "hsbc.co.uk",
  MIZU: "mizuhogroup.com",
  NDEA: "nordea.com",
  NWBK: "natwest.com",
  OCBC: "ocbc.com",
  QNBA: "qnb.com",
  RABO: "rabobank.com",
  SCBL: "sc.com",
  SMBC: "smbc.co.jp",
  SOGE: "societegenerale.com",
  UBSW: "ubs.com",
  UNCR: "unicreditgroup.eu",
  UOVB: "uobgroup.com",
  WFBI: "wellsfargo.com",
  WPAC: "westpac.com.au",
};

/**
 * Last-resort name matching, for accounts that carry neither an IFSC nor
 * a SWIFT code on file.
 */
const NAME_BANK_DOMAINS: [RegExp, string][] = [
  [/citi/i, "citibank.com"],
  [/hsbc/i, "hsbc.com"],
  [/standard\s*chartered/i, "sc.com"],
  [/deutsche/i, "db.com"],
  [/barclays/i, "barclays.co.uk"],
  [/j\.?p\.?\s*morgan|jpmorgan|chase/i, "jpmorganchase.com"],
  [/bank\s*of\s*america/i, "bankofamerica.com"],
  [/wells\s*fargo/i, "wellsfargo.com"],
  [/hdfc/i, "hdfcbank.com"],
  [/icici/i, "icicibank.com"],
  [/axis/i, "axisbank.com"],
  [/kotak/i, "kotak.com"],
  [/state\s*bank/i, "sbi.co.in"],
];

/** Pull the 4-char bank code out of the account's SWIFT/BIC routing code. */
function swiftBankCode(account: BankAccount): string | undefined {
  const swift = account.routingCodes.find((r) => /swift|bic/i.test(r.name))?.code ?? "";
  const code = swift.trim().slice(0, 4).toUpperCase();
  return /^[A-Z]{4}$/.test(code) ? code : undefined;
}

/**
 * Resolve the domain whose favicon represents this bank. Order: explicit
 * override → IFSC prefix → SWIFT/BIC prefix → bank-name match → undefined
 * (the caller renders a monogram instead).
 */
export function bankLogoDomain(account: BankAccount): string | undefined {
  if (account.domain) return account.domain;

  const ifscPrefix = account.ifscCode.trim().slice(0, 4).toUpperCase();
  if (ifscPrefix && BANK_CODE_DOMAINS[ifscPrefix]) return BANK_CODE_DOMAINS[ifscPrefix];

  const swift = swiftBankCode(account);
  if (swift && BANK_CODE_DOMAINS[swift]) return BANK_CODE_DOMAINS[swift];

  return NAME_BANK_DOMAINS.find(([re]) => re.test(account.bankName))?.[1];
}

/**
 * Resolve an account's configured display format into printable
 * label/value pairs (PRD #20 → "Document Display Format"). Lines whose
 * value is blank are dropped so a document never prints an empty row.
 */
export function bankAccountDisplayLines(account: BankAccount): { label: string; value: string }[] {
  return account.displayFormat
    .map((l) => ({ label: l.label, value: displayFieldValue(l.field, account) }))
    .filter((l) => l.value.trim() !== "");
}

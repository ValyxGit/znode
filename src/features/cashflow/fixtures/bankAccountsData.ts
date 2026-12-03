import { BankAccount, defaultDisplayFormat } from "../model/bankAccountsData";

/* ── Seed data ─────────────────────────────────────────────────── */

export const INITIAL_BANK_ACCOUNTS: BankAccount[] = [
  {
    id: "ba_hdfc",
    statementSenderName: "Arjun Mehta",
    statementSenderEmail: "arjun.mehta@fynd.example",
    bankName: "HDFC Bank",
    // Leading zeros retained on purpose — see the accountNumber doc comment.
    accountNumber: "0050100123456789",
    currency: "INR",
    batLabel: "HDFC Current - 4821",
    beneficiaryName: "Shopsense Retail Technologies Ltd",
    alias: "HDFC Collections",
    description: "Primary collections account for domestic customers.",
    ifscCode: "HDFC0000023",
    routingCodes: [{ id: "rc_hdfc_swift", name: "SWIFT Code", code: "HDFCINBBXXX" }],
    displayFormat: defaultDisplayFormat("INR"),
    status: "Active",
    pull: {
      lastAttemptAt: "24 Apr 2026, 06:15 AM",
      ok: true,
      noChangesReason:
        "The statement was processed successfully. All transactions were already imported.",
      lastSuccessAt: "24 Apr 2026, 06:15 AM",
    },
  },
  {
    id: "ba_icici",
    statementSenderName: "Aisha Khan",
    statementSenderEmail: "aisha.khan@fynd.example",
    bankName: "ICICI Bank LTD",
    accountNumber: "643805051475",
    currency: "INR",
    batLabel: "ICICI Ops - 3310",
    beneficiaryName: "Shopsense Retail Technologies Ltd",
    alias: "ICICI Operations",
    description: "Operating account — payroll, rent and vendor payouts.",
    ifscCode: "ICIC0006438",
    routingCodes: [],
    displayFormat: defaultDisplayFormat("INR"),
    status: "Active",
    pull: {
      lastAttemptAt: "24 Apr 2026, 06:15 AM",
      ok: false,
      error: "No data found — the statement mail for 23 Apr never arrived.",
      lastSuccessAt: "23 Apr 2026, 06:12 AM",
    },
  },
  {
    /*
     * Long-tail example: a co-operative bank whose IFSC prefix (SRCB) is
     * not in the code map, with no SWIFT on file and a name that matches
     * nothing. Every resolution route misses, so the UI falls back to a
     * monogram tile. Setting `domain` on the account is the escape hatch.
     */
    id: "ba_saraswat",
    statementSenderName: "Vikram Das",
    statementSenderEmail: "vikram.das@fynd.example",
    bankName: "Saraswat Co-operative Bank",
    accountNumber: "0120100004417",
    currency: "INR",
    batLabel: "Saraswat Current - 4417",
    beneficiaryName: "Shopsense Retail Technologies Ltd",
    alias: "Saraswat Branch Collections",
    description: "Branch-level cash deposits from western region stores.",
    ifscCode: "SRCB0000120",
    routingCodes: [],
    displayFormat: defaultDisplayFormat("INR"),
    status: "Active",
    pull: {
      lastAttemptAt: "24 Apr 2026, 06:15 AM",
      ok: true,
      lastSuccessAt: "24 Apr 2026, 06:15 AM",
    },
  },
  {
    // Non-INR: no IFSC, routing codes carry the identifiers instead. Also
    // the inactive example — daily pull stopped, still visible in the slicer.
    id: "ba_citi_usd",
    statementSenderName: "Arjun Mehta",
    statementSenderEmail: "arjun.mehta@fynd.example",
    bankName: "Citibank N.A.",
    accountNumber: "00317742901",
    currency: "USD",
    batLabel: "Citi USD - 2901",
    beneficiaryName: "Shopsense Retail Technologies Ltd",
    alias: "Citi USD Exports",
    description: "Export receipts from US and EU customers.",
    ifscCode: "",
    routingCodes: [
      { id: "rc_citi_swift", name: "SWIFT Code", code: "CITIUS33" },
      { id: "rc_citi_aba", name: "ABA Routing Number", code: "021000089" },
    ],
    displayFormat: [
      { id: "dl_c_ben", field: "beneficiaryName", label: "Beneficiary name" },
      { id: "dl_c_acc", field: "accountNumber", label: "Account number" },
      { id: "dl_c_swift", field: "routing:rc_citi_swift", label: "SWIFT Code" },
      { id: "dl_c_bank", field: "bankName", label: "Bank name" },
    ],
    status: "Inactive",
    pull: {
      lastAttemptAt: "12 Apr 2026, 06:15 AM",
      ok: true,
      lastSuccessAt: "12 Apr 2026, 06:15 AM",
    },
  },
  {
    /*
     * SWIFT-route example. There is no IFSC (SGD account) and "DBS Bank
     * Singapore" matches no name pattern, so the logo can only resolve via
     * the SWIFT/BIC bank code: DBSSSGSG -> DBSS -> dbs.com.
     */
    id: "ba_dbs_sgd",
    statementSenderName: "Aisha Khan",
    statementSenderEmail: "aisha.khan@fynd.example",
    bankName: "DBS Bank Singapore",
    accountNumber: "0038811274",
    currency: "SGD",
    batLabel: "DBS SGD - 1274",
    beneficiaryName: "Shopsense Retail Technologies Ltd",
    alias: "DBS SGD Collections",
    description: "APAC customer receipts settled in Singapore dollars.",
    ifscCode: "",
    routingCodes: [
      { id: "rc_dbs_swift", name: "SWIFT Code", code: "DBSSSGSG" },
      { id: "rc_dbs_bank", name: "Bank Code", code: "7171" },
    ],
    displayFormat: [
      { id: "dl_d_ben", field: "beneficiaryName", label: "Beneficiary name" },
      { id: "dl_d_acc", field: "accountNumber", label: "Account number" },
      { id: "dl_d_swift", field: "routing:rc_dbs_swift", label: "SWIFT Code" },
      { id: "dl_d_bank", field: "bankName", label: "Bank name" },
    ],
    status: "Active",
    pull: {
      lastAttemptAt: "24 Apr 2026, 06:15 AM",
      ok: true,
      lastSuccessAt: "24 Apr 2026, 06:15 AM",
    },
  },
];

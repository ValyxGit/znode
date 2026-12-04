// ── Chart of Accounts (Phase 1 — Double Entry Accounting) ─────────────────────
// 22 default accounts seeded on first load. Codes are strings (not numbers) so
// dotted sub-account notation like "2100.01" survives. See
// apps/web/src/docs/DoubleEntry-Phase1-PRD.md for the full schema and rules.

/** Stable account IDs mirror the code prefix for readability across role
 *  mappings and journal lines. e.g. `acc_1100` is the AR account. */
export const ACC_ID = {
  AR: 'acc_1100',
  BANK: 'acc_1200',
  PG: 'acc_1210',
  PDC: 'acc_1250',
  TDS: 'acc_1300',
  INPUT_GST: 'acc_1305',
  GST_OUTPUT: 'acc_2100',
  CGST: 'acc_2100_01',
  SGST: 'acc_2100_02',
  IGST: 'acc_2100_03',
  UTGST: 'acc_2100_04',
  CESS: 'acc_2100_05',
  UNEARNED: 'acc_2200',
  SEC_DEPOSIT: 'acc_2300',
  UNIDENTIFIED: 'acc_2900',
  OB_OFFSET: 'acc_3000',
  SALES_REVENUE: 'acc_4000',
  SALES_RETURN: 'acc_4100',
  OTHER_INCOME: 'acc_4500',
  BANK_CHARGES: 'acc_5000',
  BAD_DEBT: 'acc_5100',
  FX: 'acc_6000',
} as const;

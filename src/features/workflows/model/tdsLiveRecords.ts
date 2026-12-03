import { isTdsIsoDate, type TdsLiveScope, type TdsLiveSource } from "./tdsLiveContract";
import { reconcileTds } from "./tdsReconciliation";
import type { TdsCredit, TdsCustomer, TdsDeduction, TdsRun } from "./tdsTypes";

export type DeductionFile = {
  name: string;
  customers: TdsCustomer[];
  deductions: (TdsDeduction & { sourceRow: number })[];
};
export type CreditFile = {
  name: string;
  credits: TdsCredit[];
  samplePortal?: true;
  portalCredentialLabel?: string;
};
export type TdsLiveFiles = { deductions?: DeductionFile; statement?: CreditFile };
export type TdsLiveRun = TdsRun & { deductionFile: DeductionFile };
export const tdsLiveCsvColumns = {
  deductions: "id,customer_name,tan,date,amount_inr,invoice,payment",
  statement: "id,tan,date,amount_inr",
} as const;
export const tdsLiveFileLimit = 1_000_000;
export const tdsLiveRecordLimit = 10_000;

function cells(line: string, row: number) {
  const field = / *("(?:[^"]|"")*"|[^,"]*?) *(,|$)/gy;
  const values: string[] = [];
  while (true) {
    const match = field.exec(line);
    if (!match) throw new Error(`Row ${row}: check CSV quoting.`);
    values.push(
      match[1].startsWith('"') ? match[1].slice(1, -1).replaceAll('""', '"') : match[1].trim(),
    );
    if (!match[2]) return values;
  }
}

function parseRows(raw: string, source: TdsLiveSource) {
  if (raw.length > tdsLiveFileLimit) throw new Error("Choose a CSV up to 1 MB.");
  const lines = raw
    .replace(/^\uFEFF/, "")
    .trimEnd()
    .split(/\r?\n/);
  if (lines.length > tdsLiveRecordLimit + 1)
    throw new Error("Choose a CSV with at most 10,000 records.");
  const headers = cells(lines[0], 1).map((value) => value.trim().toLowerCase());
  const allowed = tdsLiveCsvColumns[source].split(",");
  const required = allowed.filter((key) => key !== "invoice" && key !== "payment");
  if (
    new Set(headers).size !== headers.length ||
    !headers.every((key) => allowed.includes(key)) ||
    !required.every((key) => headers.includes(key))
  )
    throw new Error(`Required columns: ${required.join(", ")}.`);
  const seen = new Set<string>();
  return lines.slice(1).flatMap((line, index) => {
    const sourceRow = index + 2;
    if (!line.trim()) return [];
    const fields = cells(line, sourceRow);
    if (fields.length !== headers.length || fields.some((value) => value.length > 250))
      throw new Error(`Row ${sourceRow}: check the columns and field lengths.`);
    const record = Object.fromEntries(headers.map((key, i) => [key, fields[i].trim()]));
    const { id, date, customer_name: name, amount_inr: amount, invoice, payment } = record;
    const tan = record.tan.toUpperCase();
    if (!id || seen.has(id)) throw new Error(`Row ${sourceRow}: enter a unique record ID.`);
    if (!/^[A-Z]{4}\d{5}[A-Z]$/.test(tan)) throw new Error(`Row ${sourceRow}: enter a valid TAN.`);
    if (!isTdsIsoDate(date)) throw new Error(`Row ${sourceRow}: enter a valid YYYY-MM-DD date.`);
    if (!/^\d{1,9}(?:\.\d{1,2})?$/.test(amount))
      throw new Error(
        `Row ${sourceRow}: enter a nonnegative INR amount with at most two decimals.`,
      );
    const [whole, fraction = ""] = amount.split(".");
    seen.add(id);
    return [
      {
        id,
        tan,
        date,
        sourceRow,
        paise: Number(whole) * 100 + Number(fraction.padEnd(2, "0")),
        name,
        invoice,
        payment,
      },
    ];
  });
}

export function readTdsDeductionFile(name: string, raw: string): DeductionFile {
  const rows = parseRows(raw, "deductions");
  if (!rows.length) throw new Error("Include at least one recorded deduction.");
  const customers = new Map<string, TdsCustomer>();
  const deductions = rows.map((row) => {
    if (!row.name) throw new Error(`Row ${row.sourceRow}: enter the customer name.`);
    const existing = customers.get(row.tan);
    if (existing && existing.name.toLowerCase() !== row.name.toLowerCase())
      throw new Error(`Row ${row.sourceRow}: this TAN has conflicting customer names.`);
    if (!existing)
      customers.set(row.tan, { id: row.tan, tan: row.tan, name: row.name, contacts: [] });
    return {
      id: row.id,
      customerId: row.tan,
      date: row.date,
      paise: row.paise,
      sourceRow: row.sourceRow,
      invoice: row.invoice ?? "",
      payment: row.payment ?? "",
    };
  });
  return { name, customers: [...customers.values()], deductions };
}

export function readTdsCreditFile(
  name: string,
  raw: string,
): CreditFile & { credits: (TdsCredit & { sourceRow: number })[] } {
  return {
    name,
    credits: parseRows(raw, "statement").map(({ id, tan, date, paise, sourceRow }) => ({
      id,
      tan,
      date,
      paise,
      sourceRow,
    })),
  };
}

export function readEditedTdsStatement(name: string, rows: readonly (readonly string[])[]) {
  const quote = (value: string) => `"${value.trim().replaceAll('"', '""')}"`;
  const csv = [
    tdsLiveCsvColumns.statement,
    ...rows.map((fields) =>
      fields.some((value) => value.trim()) ? fields.map(quote).join(",") : "",
    ),
  ].join("\r\n");
  if (new TextEncoder().encode(csv).length > tdsLiveFileLimit)
    throw new Error("The edited statement must be 1 MB or less.");
  return readTdsCreditFile(name, csv);
}

export function matchingTdsCustomers(customers: TdsCustomer[], name: string) {
  const query = name.trim().toLowerCase();
  const byTan = customers.filter((customer) => query.includes(customer.tan.toLowerCase()));
  if (byTan.length) return byTan;
  const exact = customers.filter((customer) => customer.name.toLowerCase() === query);
  return exact.length
    ? exact
    : customers.filter((customer) => customer.name.toLowerCase().startsWith(`${query} `));
}

export function compareTdsFiles(
  scope: TdsLiveScope,
  deductionFile: DeductionFile,
  statement: CreditFile,
): TdsLiveRun {
  const { customers, deductions } = deductionFile;
  const customerIds =
    scope.customers === "all"
      ? customers.map((customer) => customer.id)
      : scope.customers.map((name) => {
          const matches = matchingTdsCustomers(customers, name);
          if (matches.length !== 1)
            throw new Error(
              matches.length
                ? `“${name}” matches multiple deductors. Specify the exact customer and TAN.`
                : `“${name}” was not found in the deduction file. Which customer should I compare?`,
            );
          return matches[0].id;
        });
  const comparisonScope = {
    start: scope.start,
    end: scope.end,
    customerIds: [...new Set(customerIds)],
  };
  const { rows } = reconcileTds(comparisonScope, {
    customers,
    deductions,
    credits: statement.credits,
  });
  const compared = new Set(rows.map((row) => row.customer.tan));
  const known = new Set(customers.map((customer) => customer.tan));
  const selected = new Set(customerIds);
  const unassigned = statement.credits.filter(
    (credit) =>
      credit.date >= scope.start &&
      credit.date <= scope.end &&
      !compared.has(credit.tan) &&
      (selected.has(credit.tan) || (scope.customers === "all" && !known.has(credit.tan))),
  );
  const createdAt = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    createdAt,
    scope: comparisonScope,
    rows,
    unassigned,
    source: "upload",
    deductionFile,
    statement: {
      fileName: statement.name,
      source: "upload",
      importedAt: createdAt,
      credits: statement.credits,
    },
  };
}

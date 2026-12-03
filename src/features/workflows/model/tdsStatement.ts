import type { TdsCredit } from "./tdsTypes";
/** Exact prototype schema: id,tan,date,amount_inr. Reject ambiguous files as a whole. */
export function parseTdsStatementCsv(text: string): TdsCredit[] {
  if (text.length > 1000000) throw new Error("Choose a CSV smaller than 1 MB.");
  const lines = text
    .replace(/^\uFEFF/, "")
    .trim()
    .split(/\r?\n/);
  if (lines.length < 2 || lines.length > 1001)
    throw new Error("Include between 1 and 1,000 credit rows.");
  // This deliberately narrow importer accepts unquoted fields only, as the sample template documents.
  if (/[";]/.test(text))
    throw new Error("Use the sample comma-separated format without quoted or multiline fields.");
  const headers = lines[0].split(",").map((value) => value.trim().toLowerCase());
  if (headers.join(",") !== "id,tan,date,amount_inr")
    throw new Error("Use these columns in order: id,tan,date,amount_inr.");
  const seen = new Set<string>();
  return lines.slice(1).map((line, index) => {
    const fields = line.split(",").map((value) => value.trim());
    const [id, rawTan, date, amount] = fields;
    const row = index + 2;
    if (fields.length !== 4 || !id || seen.has(id))
      throw new Error(`Row ${row}: use a unique credit ID and exactly four fields.`);
    const tan = rawTan.toUpperCase();
    if (!/^[A-Z]{4}\d{5}[A-Z]$/.test(tan))
      throw new Error(`Row ${row}: enter a valid 10-character TAN.`);
    const parsed = new Date(`${date}T00:00:00Z`);
    if (
      !/^\d{4}-\d\d-\d\d$/.test(date) ||
      Number.isNaN(parsed.getTime()) ||
      parsed.toISOString().slice(0, 10) !== date ||
      date < "2026-04-01" ||
      date > "2027-03-31"
    )
      throw new Error(`Row ${row}: use a valid date in financial year 2026–27.`);
    if (!/^\d{1,9}(?:\.\d{1,2})?$/.test(amount))
      throw new Error(
        `Row ${row}: enter a nonnegative INR amount with at most two decimal places.`,
      );
    const [whole, fraction = ""] = amount.split(".");
    const paise = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
    seen.add(id);
    return { id, tan, date, paise, sourceRow: row };
  });
}
export function statementCsv(credits: TdsCredit[]) {
  return [
    "id,tan,date,amount_inr",
    ...credits.map((row) => `${row.id},${row.tan},${row.date},${(row.paise / 100).toFixed(2)}`),
  ].join("\n");
}

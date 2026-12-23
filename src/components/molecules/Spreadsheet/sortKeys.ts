/**
 * What a cell sorts and filters by, when that isn't its text: "9,500.00" is 9500 and "02-Apr-26" is a day number, so
 * amounts sort by size and dates by time. The cell still shows its text, exactly as in the file.
 */

const AMOUNT = /^(?:[₹$€£]|Rs\.?|INR|USD|EUR|GBP)?\s*(\d{1,3}(?:,\d{2,3})+|\d+)?(\.\d+)?\s*(%|Cr\.?|Dr\.?)?$/i;

/** "₹1,18,000.00" → 118000, "(250.50)" and "-250.50" → -250.5, "18%" → 0.18. Null for anything that isn't an amount. */
export function amountOf(text: string): number | null {
  let rest = text.trim();
  let sign = 1;
  if (/^\(.+\)$/.test(rest)) {
    sign = -1;
    rest = rest.slice(1, -1).trim();
  } else if (/^[-−+]/.test(rest)) {
    sign = rest.startsWith('+') ? 1 : -1;
    rest = rest.slice(1).trim();
  }
  const match = AMOUNT.exec(rest);
  if (!match || (!match[1] && !match[2])) return null;
  const digits = `${(match[1] ?? '').replace(/,/g, '')}${match[2] ?? ''}`;
  // Past 15 digits a number can't hold it (an account number, a UTR), so it stays text.
  if (digits.replace(/\D/g, '').length > 15) return null;
  return (sign * Number(digits)) / (match[3] === '%' ? 100 : 1);
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
type DateParts = { a: number; b: number; year: number; named: boolean };

function fullYear(text: string) {
  const year = Number(text);
  return text.length > 2 ? year : year + (year < 70 ? 2000 : 1900);
}

/** Days since 1899-12-30, as Excel counts them, or null when there is no such day. */
function dayNumber(year: number, month: number, day: number): number | null {
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  return date.getTime() / 86_400_000 + 25_569;
}

/** "02/04/2026" and "02-Apr-26" in parts; for numbers only, which of `a` and `b` is the month is the column's to say. */
function dateParts(text: string): DateParts | null {
  const named = /^(\d{1,2})[-/. ]([a-z]{3,9})\.?[-/., ]+(\d{4}|\d{2})$/i.exec(text.trim());
  if (named) {
    const month = MONTHS.indexOf(named[2].slice(0, 3).toLowerCase()) + 1;
    return month ? { a: Number(named[1]), b: month, year: fullYear(named[3]), named: true } : null;
  }
  const numeric = /^(\d{1,2})([-/.])(\d{1,2})\2(\d{4}|\d{2})$/.exec(text.trim());
  return numeric ? { a: Number(numeric[1]), b: Number(numeric[3]), year: fullYear(numeric[4]), named: false } : null;
}

/** One column's sort keys, by row; null where the text itself is the key. ISO dates already sort right as text. */
function columnKeys(cells: readonly string[]): (number | null)[] {
  const dates = cells.map((cell) => dateParts(cell));
  // Day first, as in India, unless a second part past 12 shows the column is month first.
  const monthFirst =
    dates.some((date) => date && !date.named && date.b > 12) &&
    dates.every((date) => !date || date.named || date.a <= 12);
  return cells.map((cell, row) => {
    const date = dates[row];
    if (!date) return amountOf(cell);
    return monthFirst && !date.named ? dayNumber(date.year, date.a, date.b) : dayNumber(date.year, date.b, date.a);
  });
}

/** Sort keys for every cell under the heading row, `keys[row][column]`. */
export function sortKeys(rows: readonly (readonly string[])[]): (number | null)[][] {
  const width = rows[0]?.length ?? 0;
  const columns = Array.from({ length: width }, (_, column) =>
    columnKeys(rows.slice(1).map((row) => row[column] ?? '')),
  );
  return rows.map((_, row) => columns.map((keys) => (row === 0 ? null : keys[row - 1])));
}

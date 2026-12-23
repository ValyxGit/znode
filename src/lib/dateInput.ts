/** Dates as people type them. Values stay YYYY-MM-DD; the field shows DD/MM/YYYY. */

export const DATE_FORMAT = 'DD/MM/YYYY';

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const FULL_MONTHS = [
  'january',
  'february',
  'march',
  'april',
  'may',
  'june',
  'july',
  'august',
  'september',
  'october',
  'november',
  'december',
];

/** YYYY-MM-DD for a real calendar date, otherwise null (31 February, month 13). */
function toIso(year: number, month: number, day: number): string | null {
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  return date.toISOString().slice(0, 10);
}

/**
 * The YYYY-MM-DD date in a typed text, or null. Day first: "15/01/2027", "15-1-2027", "15012027", "15 Jan 2027"; also
 * "2027-01-15". A two-digit year counts only with `shortYear`, because "15/01/20" may be on its way to "15/01/2027".
 */
export function parseDateInput(text: string, { shortYear = false } = {}): string | null {
  const typed = text.trim().toLowerCase();
  let match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(typed);
  if (match) return toIso(Number(match[1]), Number(match[2]), Number(match[3]));

  match =
    /^(\d{1,2})[/.\- ](\d{1,2})[/.\- ](\d{4})$/.exec(typed) ??
    /^(\d{2})(\d{2})(\d{4})$/.exec(typed) ??
    (shortYear ? /^(\d{1,2})[/.\- ](\d{1,2})[/.\- ](\d{2})$/.exec(typed) : null);
  if (match) {
    const year = Number(match[3]);
    return toIso(match[3]!.length === 2 ? 2000 + year : year, Number(match[2]), Number(match[1]));
  }

  match = /^(\d{1,2})[ -]([a-z]+)[ ,-]+(\d{4})$/.exec(typed);
  if (!match) return null;
  const name = match[2]!;
  const month = Math.max(MONTHS.indexOf(name), FULL_MONTHS.indexOf(name));
  return month < 0 ? null : toIso(Number(match[3]), month + 1, Number(match[1]));
}

/** "2027-01-15" → "15/01/2027"; anything else becomes "". */
export function formatDateInput(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  return match ? `${match[3]}/${match[2]}/${match[1]}` : '';
}

/** A YYYY-MM-DD date as a local Date, for the calendar. */
export function isoToDate(iso: string | undefined): Date | undefined {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso ?? '');
  return match ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])) : undefined;
}

export function dateToIso(date: Date): string {
  return toIso(date.getFullYear(), date.getMonth() + 1, date.getDate()) ?? '';
}

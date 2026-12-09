const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

const display = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

/** "2026-04-01" → "1 Apr 2026". Other strings are returned as they are. */
export function formatIsoDate(date: string): string {
  if (!ISO_DATE.test(date)) return date;
  const parsed = new Date(`${date}T00:00:00Z`);
  return Number.isNaN(parsed.getTime()) ? date : display.format(parsed);
}

/** "1 Apr 2026 – 30 Jun 2026" */
export function formatIsoRange(start: string, end: string): string {
  return `${formatIsoDate(start)} – ${formatIsoDate(end)}`;
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function isIsoDateString(input: unknown): input is string {
  return typeof input === 'string' && ISO_DATE.test(input);
}

export function validateDateRange(start: string, end: string): { ok: true } | { ok: false; message: string } {
  if (!isIsoDateString(start) || !isIsoDateString(end)) {
    return { ok: false, message: 'Enter a valid start and end date.' };
  }
  if (end < start) {
    return { ok: false, message: 'End date must be on or after the start date.' };
  }
  return { ok: true };
}

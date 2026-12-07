/** TDS-shaped types and helpers used by chat-session blocks (not full reconciliation domain). */

export type TdsScope = { start: string; end: string; customerIds: string[] };

export type TdsQuestion = 'period' | 'customers' | 'source' | 'connection' | 'upload';

export type TdsLiveScope = { start: string; end: string; customers: 'all' | string[] };

export type TdsLiveSource = 'deductions' | 'statement';

export const tdsLiveSourceNames = {
  deductions: 'Recorded TDS deductions',
  statement: 'Form 26AS credits',
} as const;

export type TdsWorkingPending = {
  id: number;
  kind: 'understand' | 'fetch' | 'reconcile' | 'reply' | 'send';
  draft?: unknown;
  input: string;
  phase: number;
  status: 'running' | 'stopped';
};

export type TdsChat = {
  pending?: TdsWorkingPending;
};

export function isTdsIsoDate(input: unknown): input is string {
  if (typeof input !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(input)) return false;
  const date = new Date(`${input}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === input;
}

export const tdsDate = (date: string) =>
  new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  }).format(new Date(date.length === 10 ? `${date}T00:00:00+05:30` : date));

export function validTdsScope(scope: TdsScope, customers?: ReadonlyArray<{ id: string }>) {
  const realDate = (date: string) => {
    const parsed = new Date(`${date}T00:00:00Z`);
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
  };
  return (
    realDate(scope.start) &&
    realDate(scope.end) &&
    /^2026-\d\d-\d\d$/.test(scope.start) &&
    /^2026-\d\d-\d\d$/.test(scope.end) &&
    scope.start >= '2026-04-01' &&
    scope.end <= '2026-11-20' &&
    scope.start <= scope.end &&
    scope.customerIds.length > 0 &&
    (!customers || scope.customerIds.every((id) => customers.some((c) => c.id === id)))
  );
}

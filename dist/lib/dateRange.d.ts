/** "2026-04-01" → "1 Apr 2026". Other strings are returned as they are. */
export declare function formatIsoDate(date: string): string;
/** Why a date is outside `min` and `max`, e.g. "Choose 1 Apr 2026 or later.", or undefined. */
export declare function dateBoundsIssue(date: string, { min, max }: {
    min?: string;
    max?: string;
}): string | undefined;
/** "1 Apr 2026 – 30 Jun 2026" */
export declare function formatIsoRange(start: string, end: string): string;
//# sourceMappingURL=dateRange.d.ts.map
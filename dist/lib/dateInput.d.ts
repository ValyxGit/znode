/** Dates as people type them. Values stay YYYY-MM-DD; the field shows DD/MM/YYYY. */
export declare const DATE_FORMAT = "DD/MM/YYYY";
/**
 * The YYYY-MM-DD date in a typed text, or null. Day first: "15/01/2027", "15-1-2027", "15012027", "15 Jan 2027"; also
 * "2027-01-15". A two-digit year counts only with `shortYear`, because "15/01/20" may be on its way to "15/01/2027".
 */
export declare function parseDateInput(text: string, { shortYear }?: {
    shortYear?: boolean | undefined;
}): string | null;
/** "2027-01-15" → "15/01/2027"; anything else becomes "". */
export declare function formatDateInput(iso: string): string;
/** A YYYY-MM-DD date as a local Date, for the calendar. */
export declare function isoToDate(iso: string | undefined): Date | undefined;
export declare function dateToIso(date: Date): string;
//# sourceMappingURL=dateInput.d.ts.map
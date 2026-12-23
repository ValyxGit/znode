/**
 * What a cell sorts and filters by, when that isn't its text: "9,500.00" is 9500 and "02-Apr-26" is a day number, so
 * amounts sort by size and dates by time. The cell still shows its text, exactly as in the file.
 */
/** "₹1,18,000.00" → 118000, "(250.50)" and "-250.50" → -250.5, "18%" → 0.18. Null for anything that isn't an amount. */
export declare function amountOf(text: string): number | null;
/** Sort keys for every cell under the heading row, `keys[row][column]`. */
export declare function sortKeys(rows: readonly (readonly string[])[]): (number | null)[][];
//# sourceMappingURL=sortKeys.d.ts.map
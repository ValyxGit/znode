/** One selected block. Rows and columns are zero-based, and rows are the file's, whatever the sort or filter. */
export type SelectedRange = {
    /** In ascending order; null for whole columns. */
    rows: readonly number[] | null;
    /** First and last; null for whole rows. */
    columns: readonly [number, number] | null;
};
/** The selection as a person would say it: "cell A15", "cells B2:D5", "rows 2–5, 9", "column C" or "the whole sheet". */
export declare function describeSelection(ranges: readonly SelectedRange[]): string;
/** The first row's text over a lone cell or column, e.g. "amount_inr"; empty for anything else, and for that row itself. */
export declare function headingOf(ranges: readonly SelectedRange[], firstRow?: readonly string[]): string;
/** The reference as text, the cells first: "Cell A15 · amount_inr · Tab “Annex 1” · recon.xlsx". */
export declare function selectionText(cells: string, file: {
    name: string;
    tab?: string;
    heading?: string;
}): string;
//# sourceMappingURL=selectionText.d.ts.map
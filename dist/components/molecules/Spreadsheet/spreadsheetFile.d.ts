import type { Sheet } from './Spreadsheet.schema';
/** Preview limits (as in zoolander's SpreadsheetRenderer): parsing stops past them and the grid says so. */
export declare const MAX_ROWS = 500;
export declare const MAX_COLUMNS = 50;
/**
 * Largest file read, 15 MB (Valyx's upload limit). SheetJS reads a whole file on the page's main thread, whatever
 * `sheetRows` says: 15 MB takes about half a second, and much more could freeze or crash the tab.
 */
export declare const MAX_FILE_BYTES: number;
export type SpreadsheetFormat = 'xlsx' | 'xls' | 'csv';
/** A worksheet as read from a file: `rows` stop at the limits, the totals say how much there really is. */
export type LoadedSheet = Sheet & {
    /** Rows in the file, or null when parsing stopped early and the reader didn't record the extent. */
    totalRows: number | null;
    totalColumns: number;
    truncated: boolean;
    /** Hyperlinks by cell address ("G17"), as the file has them: "#'Annex 1'!A1" or "https://…". */
    links?: Record<string, string>;
};
/** Where a hyperlink goes: a cell of this workbook (`sheet` null for the same sheet), or a web or mail address. */
export type LinkTarget = {
    kind: 'cell';
    sheet: string | null;
    row: number;
    column: number;
} | {
    kind: 'url';
    href: string;
};
/** 0 → A, 25 → Z, 26 → AA. */
export declare function columnLetter(index: number): string;
/** "B4" → { row: 3, column: 1 } (zero-based), or null. */
export declare function parseAddress(address: string): {
    row: number;
    column: number;
} | null;
/**
 * Reads a hyperlink's target. In-workbook links are "#Sheet!A1", "#'Sheet name'!$B$4:$C$9" or "#A1" (same sheet);
 * a range opens on its first cell, and a sheet link to something other than a cell (a column, a name) opens on A1.
 * Web and mail links are kept; anything else (local files, scripts, defined names alone) is not followed.
 */
export declare function resolveLink(target: string): LinkTarget | null;
/**
 * The CSV delimiter, from the header line only (quoted text ignored); a comma by default.
 * SheetJS's own sniffing looks further into the file, so a one-column CSV whose text has ";" was split.
 */
export declare function detectCsvDelimiter(text: string): string;
/** The explicit format, else the file name's extension, else the MIME type (attachments often come as octet-stream). */
export declare function resolveFormat(source: {
    format?: SpreadsheetFormat;
    fileName?: string;
    mimeType?: string | null;
}): SpreadsheetFormat | null;
/**
 * Rectangular rows: every row as long as the widest, with trailing blank rows and columns dropped.
 * This is the shape the grid shows and the value carries.
 */
export declare function tidyRows(rows: readonly (readonly string[])[]): string[][];
/** Clipboard text from a spreadsheet (tab-separated lines) as rows of cells. */
export declare function parseClipboard(text: string): string[][];
/** Fetches and reads a workbook. Errors carry a message fit to show. */
export declare function loadWorkbook(src: string, source: {
    format?: SpreadsheetFormat;
    fileName?: string;
}, signal?: AbortSignal): Promise<LoadedSheet[]>;
/** Saves the sheets as an .xlsx file in the browser. */
export declare function downloadWorkbook(sheets: readonly Sheet[], fileName: string): Promise<void>;
/** "report.csv" → "report-edited.xlsx". */
export declare function editedFileName(fileName: string | undefined): string;
//# sourceMappingURL=spreadsheetFile.d.ts.map
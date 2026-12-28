import { type SpreadsheetFormat } from '@/lib/spreadsheetFormat';
import type { DataTableCell } from './DataTableBase.schema';
/** The file a cell links to. */
export type DataTableFile = {
    /** The cell's text on one line; it names the file. */
    name: string;
    url: string;
    /** Known when the cell's text or the file's reference has a spreadsheet's extension. */
    format?: SpreadsheetFormat;
    /** Opens in the side panel. Otherwise it downloads. */
    preview: boolean;
};
/**
 * The file behind a cell with `href`, or null. With `isPreviewable`, an Excel or CSV file opens in the side panel, as in
 * FileAttachment. The type comes from the extension of the cell's text, else of the file's reference. When neither has
 * one ("View ledger", an uploaded file's id), `isPreviewable` is trusted and the response tells the type.
 */
export declare function cellFile(cell: DataTableCell | undefined, baseUrl?: string): DataTableFile | null;
//# sourceMappingURL=tableFile.d.ts.map
import { type ReactNode } from 'react';
import type { DataTableCell, DataTableColumn, DataTableRow } from './DataTableBase.schema';
import { type DataTableFile } from './tableFile';
/** Body rows in view under the heading before the table scrolls, unless `maxHeight` is given. */
export declare const VISIBLE_ROWS = 5;
/** Narrowest a column can be dragged to. */
export declare const MIN_COLUMN_WIDTH = 48;
/** Widest a column starts at; longer text wraps until the user widens the column. */
export declare const MAX_START_COLUMN_WIDTH = 320;
export type DataTableSelection = {
    selected: ReadonlySet<string>;
    onToggle: (value: string, checked: boolean) => void;
    onToggleAll: (checked: boolean) => void;
    /** Accessible name of a row's checkbox. */
    rowLabel: (row: DataTableRow) => string;
    allLabel: string;
    disabled?: boolean;
    readOnly?: boolean;
    /** Draw the first column's text in the brand colour on selected rows (Figma "Recipient review"). */
    highlight?: boolean;
};
export type DataTableBaseProps = {
    columns: DataTableColumn[];
    rows: DataTableRow[];
    /**
     * `default`: Figma "Results table" / "Source evidence panel" (40px neutral-50 heading, 12px medium muted).
     * `compact`: Figma "Recipient review" (37px neutral-100 heading, 12px semibold dark, 48px rows).
     */
    density?: 'default' | 'compact';
    emptyMessage?: string;
    maxHeight?: number;
    labelledBy?: string;
    describedBy?: string;
    /** Extra control after a column heading, e.g. a filter. */
    headerAccessory?: (column: DataTableColumn) => ReactNode;
    selection?: DataTableSelection;
    /** Makes rows activatable (click or Enter on the first cell), e.g. to open the records behind a result. */
    onRowActivate?: (row: DataTableRow) => void;
    rowActionLabel?: (row: DataTableRow) => string;
    /** The API origin, put in front of each cell's `href`. */
    fileBaseUrl?: string;
    /** Opens a cell's Excel or CSV file; the parent shows it in a SpreadsheetPanel. Without it every file downloads. */
    onPreviewFile?: (file: DataTableFile) => void;
    className?: string;
};
export declare function cellText(cell: DataTableCell | undefined): string;
/**
 * A table whose heading stays in view while the rows scroll both ways. It shows the heading and up to
 * {@link VISIBLE_ROWS} rows (or `maxHeight` pixels). The user can drag a heading's edge to resize its column
 * (double-click resets it) and its grip to move it. A cell with `href` links to its file. Widths and order are this component's own state: they are not
 * part of any value and reset when it mounts again. Composed by DataTable, ResultsTable, EvidencePanel and
 * RecipientReview.
 */
export declare function DataTableBase({ columns, rows, density, emptyMessage, maxHeight, labelledBy, describedBy, headerAccessory, selection, onRowActivate, rowActionLabel, fileBaseUrl, onPreviewFile, className, }: DataTableBaseProps): import("react").JSX.Element;
//# sourceMappingURL=DataTableBase.d.ts.map
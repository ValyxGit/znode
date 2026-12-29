import '@univerjs/preset-sheets-core/lib/index.css';
import '@univerjs/preset-sheets-sort/lib/index.css';
import '@univerjs/preset-sheets-filter/lib/index.css';
import type { SelectedRange } from './selectionText';
export type Address = {
    row: number;
    column: number;
};
/** Sizes in pixels, from Figma "Spreadsheet editor". */
export type GridSizes = {
    letterRow: number;
    pinnedRow: number;
    row: number;
    rowNumberWidth: number;
};
export type GridSheet = {
    name: string;
    /** Cell text from A1, every row as long as the widest. */
    rows: readonly (readonly string[])[];
    rowCount: number;
    columnCount: number;
    widths: readonly number[];
    /** Cells drawn as links, by row and column. */
    isLink: (address: Address) => boolean;
    /** Rows picked at first: indexes into `rows`. */
    picked: readonly number[];
};
export type GridOptions = {
    sheets: readonly GridSheet[];
    sheetIndex: number;
    active: Address;
    sizes: GridSizes;
    /** The most rows and columns an edited sheet may have. */
    maxRows: number;
    maxColumns: number;
    editable: boolean;
    /** A sort and filter button on each cell of the pinned first row. */
    sortAndFilter: boolean;
    /** Tick boxes beside the row numbers. */
    pickRows: boolean;
    dark: boolean;
    /** The grid is on screen. */
    onReady: () => void;
    /** The selected cell, as the file numbers its rows, whatever the sort. */
    onActive: (address: Address) => void;
    onCellClick: (address: Address) => void;
    /** What the user has selected, once they let go; empty when it holds no data. Not called for a cell the grid opens on. */
    onSelect: (ranges: SelectedRange[]) => void;
    /** A key pressed on the cells, before the grid acts on it. Prevent its default to keep it from the grid. */
    onKeyDown: (event: KeyboardEvent) => void;
    /** Picked rows that are showing, as indexes into the sheet's `rows`, in the file's order. */
    onPick: (sheetIndex: number, rows: number[]) => void;
    onEdit: (sheetIndex: number, rows: string[][]) => void;
    /** A paste that would pass `maxRows` or `maxColumns`; it is not made. */
    onTooLarge: () => void;
};
export type Grid = {
    /** Opens a sheet on a cell and brings it into view. */
    open: (sheetIndex: number, active: Address) => void;
    setCell: (address: Address, text: string) => void;
    setWidths: (sheetIndex: number, widths: readonly number[]) => void;
    clearPicked: () => void;
    /** Where the selected cells are, in pixels from the grid's corner; null when out of view or under the filter menu. */
    selectionBox: () => {
        top: number;
        bottom: number;
        left: number;
    } | null;
    /** Calls back whenever `selectionBox` may have changed on its own, e.g. by scrolling. Returns the way to stop. */
    onBoxChange: (listener: () => void) => () => void;
    setDark: (dark: boolean) => void;
    focus: () => void;
    dispose: () => void;
};
export declare function createGrid(host: HTMLElement, options: GridOptions): Grid;
//# sourceMappingURL=univerGrid.d.ts.map
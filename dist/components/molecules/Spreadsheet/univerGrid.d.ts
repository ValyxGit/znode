import '@univerjs/preset-sheets-core/lib/index.css';
import '@univerjs/preset-sheets-sort/lib/index.css';
import '@univerjs/preset-sheets-filter/lib/index.css';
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
    setDark: (dark: boolean) => void;
    focus: () => void;
    dispose: () => void;
};
export declare function createGrid(host: HTMLElement, options: GridOptions): Grid;
//# sourceMappingURL=univerGrid.d.ts.map
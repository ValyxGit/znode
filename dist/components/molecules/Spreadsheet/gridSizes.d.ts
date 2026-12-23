export declare const LETTER_ROW = 28;
export declare const PINNED_ROW = 32;
export declare const ROW = 33;
export declare const ROW_NUMBER_WIDTH = 46;
export declare const PICKER_WIDTH = 70;
export declare const SCROLLBAR = 12;
/** The most rows `visibleRows` takes. */
export declare const MAX_VISIBLE_ROWS = 40;
/** The grid's height with `visibleRows` rows, counting the pinned first row. */
export declare const gridHeightFor: (visibleRows: number) => number;
/** The `visibleRows` that fill `height` pixels with a Spreadsheet that has a download button and no label. */
export declare function rowsThatFit(height: number): number;
//# sourceMappingURL=gridSizes.d.ts.map
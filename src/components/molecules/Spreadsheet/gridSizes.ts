// Figma "Spreadsheet editor / Imported data": a 28px letter row, a 32px pinned first row, then 33px rows
// (each counting its 1px bottom border), and a 46px row-number column (70px with its tick boxes).
export const LETTER_ROW = 28;
export const PINNED_ROW = 32;
export const ROW = 33;
export const ROW_NUMBER_WIDTH = 46;
export const PICKER_WIDTH = 70;
export const SCROLLBAR = 12;

/** The most rows `visibleRows` takes. */
export const MAX_VISIBLE_ROWS = 40;
const MIN_FITTED_ROWS = 5;

/** The grid's height with `visibleRows` rows, counting the pinned first row. */
export const gridHeightFor = (visibleRows: number) => LETTER_ROW + PINNED_ROW + (visibleRows - 1) * ROW + SCROLLBAR;

/** Around the grid: the download button and its gap (40), the value bar (40), the tabs (35), the borders (2). */
const CHROME = 117;
/** The line under the tabs that says a large file is cut. */
const NOTICE = 28;

/** The `visibleRows` that fill `height` pixels with a Spreadsheet that has a download button and no label. */
export function rowsThatFit(height: number): number {
  const rows = 1 + Math.floor((height - CHROME - NOTICE - gridHeightFor(1)) / ROW);
  return Math.min(MAX_VISIBLE_ROWS, Math.max(MIN_FITTED_ROWS, rows));
}

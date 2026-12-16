/**
 * A worksheet's cells as the grid reads them. A sheet read from a file is packed: every cell's text in one
 * string, with offsets, so 3 million cells cost tens of megabytes rather than millions of small strings, and the
 * reader worker hands it over almost for free. A sheet given as `value`, or being edited, is plain rows.
 */

/** Cells as the reader produces them, row by row: cell `i` is `text.slice(offsets[i], offsets[i + 1])`. */
export type PackedCells = {
  rowCount: number;
  columnCount: number;
  text: string;
  offsets: Uint32Array;
  /** The file's own value of each number or date cell (dates as epoch ms), NaN for other cells; null if none. */
  keys: Float64Array | null;
};

/** One column of the body rows (every row but the first), as the sort reads it: row `i + 1` is cell `i`. */
export type SortColumn = {
  text: string;
  starts: Uint32Array;
  ends: Uint32Array;
  /** As in {@link PackedCells.keys}: the file's number or date value, NaN for none. */
  keys: Float64Array;
};

export interface SheetCells {
  readonly rowCount: number;
  readonly columnCount: number;
  /** The cell's text; '' outside the sheet. */
  text(row: number, column: number): string;
  /** The column's body rows, ready to sort. */
  sortColumn(column: number): SortColumn;
}

class Packed implements SheetCells {
  readonly rowCount: number;
  readonly columnCount: number;
  private readonly cells: PackedCells;
  constructor(cells: PackedCells) {
    this.cells = cells;
    this.rowCount = cells.rowCount;
    this.columnCount = cells.columnCount;
  }

  text(row: number, column: number): string {
    if (row < 0 || row >= this.rowCount || column < 0 || column >= this.columnCount) return '';
    const index = row * this.columnCount + column;
    return this.cells.text.slice(this.cells.offsets[index], this.cells.offsets[index + 1]);
  }

  sortColumn(column: number): SortColumn {
    const count = Math.max(0, this.rowCount - 1);
    const starts = new Uint32Array(count);
    const ends = new Uint32Array(count);
    const keys = new Float64Array(count).fill(NaN);
    const inside = column >= 0 && column < this.columnCount;
    for (let body = 0; body < count && inside; body += 1) {
      const index = (body + 1) * this.columnCount + column;
      starts[body] = this.cells.offsets[index];
      ends[body] = this.cells.offsets[index + 1];
      if (this.cells.keys) keys[body] = this.cells.keys[index];
    }
    return { text: this.cells.text, starts, ends, keys };
  }
}

class Rows implements SheetCells {
  readonly rowCount: number;
  readonly columnCount: number;
  readonly rows: readonly (readonly string[])[];
  constructor(rows: readonly (readonly string[])[]) {
    this.rows = rows;
    this.rowCount = rows.length;
    this.columnCount = rows.reduce((max, row) => Math.max(max, row.length), 0);
  }

  text(row: number, column: number): string {
    return this.rows[row]?.[column] ?? '';
  }

  sortColumn(column: number): SortColumn {
    const count = Math.max(0, this.rowCount - 1);
    const starts = new Uint32Array(count);
    const ends = new Uint32Array(count);
    const parts: string[] = [];
    let at = 0;
    for (let body = 0; body < count; body += 1) {
      const text = this.rows[body + 1][column] ?? '';
      parts.push(text);
      starts[body] = at;
      at += text.length;
      ends[body] = at;
    }
    return { text: parts.join(''), starts, ends, keys: new Float64Array(count).fill(NaN) };
  }
}

export const packedCells = (cells: PackedCells): SheetCells => new Packed(cells);

export const rowCells = (rows: readonly (readonly string[])[]): SheetCells => new Rows(rows);

/** Every cell as rows of text, `columnCount` wide. Only for sheets small enough to edit or send. */
export function toRows(cells: SheetCells): string[][] {
  if (cells instanceof Rows) {
    return cells.rows.map((row) => Array.from({ length: cells.columnCount }, (_, column) => row[column] ?? ''));
  }
  return Array.from({ length: cells.rowCount }, (_, row) =>
    Array.from({ length: cells.columnCount }, (_, column) => cells.text(row, column)),
  );
}

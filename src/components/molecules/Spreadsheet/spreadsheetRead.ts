/**
 * Reading and writing workbooks with SheetJS (the free community build, `xlsx`). Pure functions that take the
 * SheetJS module, so the same code runs in the reader worker and, where a page can't start workers, on the main
 * thread. SheetJS only reads and writes files: sorting is the grid's own (spreadsheetSort.ts).
 *
 * In a browser SheetJS reads a file whole, whatever row limit it is given, and decodes text a character at a
 * time, so its memory follows the size of the file. Each kind of file is cut down to what will be shown before
 * SheetJS sees it, so every file read in a 384 MB heap in testing:
 * - CSV doesn't go through SheetJS: it is packed straight into cells, with SheetJS's parsing rules.
 * - An .xlsx package has its sheets cut and its shared strings made inline (spreadsheetZip.ts).
 * - A binary .xls file gives SheetJS only its workbook stream (spreadsheetOle.ts), with a smaller cell budget.
 * - HTML and XML saved as .xls are cut as text.
 */
import type { CellObject, WorkBook, WorkSheet } from 'xlsx';
import type { PackedCells } from './sheetCells';
import {
  canInflate,
  entryText,
  rewriteSheet,
  sharedStrings,
  writeZip,
  zipEntries,
  type SharedStrings,
  type ZipEntry,
} from './spreadsheetZip';
import { oleWorkbook } from './spreadsheetOle';

type Xlsx = typeof import('xlsx');

export type SpreadsheetFormat = 'xlsx' | 'xls' | 'csv';

export type SheetLimits = {
  /** Rows per sheet. 500,000 rows of 33px stay under the tallest box Firefox lays out (about 17.9 million px). */
  rows: number;
  /** Columns per sheet. */
  columns: number;
  /**
   * Cells in the workbook: about 60 MB in the grid for 3 million. An .xlsx file usually reaches MAX_SHEET_XML
   * first, and an .xls file gets XLS_CELL_SHARE of it.
   */
  cells: number;
  /** Characters of cell text in the workbook, so long text can't pass what one browser string holds. */
  characters: number;
};

export const LIMITS: SheetLimits = { rows: 500_000, columns: 100, cells: 3_000_000, characters: 100_000_000 };

/** Bigger files aren't fetched into the page: their uncompressed text can pass what a browser string holds. */
export const MAX_FILE_BYTES = 100 * 1024 * 1024;

/**
 * A cell SheetJS reads from a binary .xls file takes several times the memory of one from .xlsx, so .xls files
 * get this share of the cell budget: 500,000 cells, which read in a 384 MB heap in every test file.
 */
export const XLS_CELL_SHARE = 1 / 6;

/**
 * An .xlsx file's shared-strings table is held as it is in the file while its sheets are read (see
 * spreadsheetZip.ts): its bytes, and 8 bytes a string to find each one.
 */
export const MAX_SHARED_STRINGS = 5_000_000;
export const MAX_SHARED_STRINGS_BYTES = 256 * 1024 * 1024;

/**
 * Bytes of sheet XML an .xlsx workbook gives SheetJS, shared between its sheets. SheetJS holds a sheet's XML as
 * text and works on copies of it while it reads, so this, more than the cell count, is what its memory follows:
 * with 64 MB every test workbook read in a 384 MB heap (80 MB needed 512 MB). It is about 120,000 rows of ten
 * columns.
 */
export const MAX_SHEET_XML = 64 * 1024 * 1024;

/**
 * Characters of HTML or XML an .xls file of that kind gives SheetJS, which in a browser decodes such text a
 * character at a time. 8 million read in a 384 MB heap: about 6,500 rows of a 20-column HTML table.
 */
export const MAX_MARKUP_CHARACTERS = 8_000_000;

const NO_SHEETS = 'This workbook has no sheets.';
const UNREADABLE = 'This file couldn’t be read as a spreadsheet.';
const PASSWORD = 'This file is password-protected.';
export const TOO_LARGE = 'This file is too large to show here. Download it to see everything.';

/** A worksheet as read: its cells (cut at the limits) and how much the file really has. */
export type ReadSheet = {
  name: string;
  cells: PackedCells;
  /** Rows in the file, or null when the reader stopped early and the file doesn't say. */
  totalRows: number | null;
  totalColumns: number;
  /** Rows with data were left out. */
  rowsCut: boolean;
  /** Columns with data were left out. */
  columnsCut: boolean;
};

const emptyCells = (): PackedCells => ({
  rowCount: 0,
  columnCount: 0,
  text: '',
  offsets: new Uint32Array(1),
  keys: null,
});

const CSV_DELIMITERS = [',', ';', '\t', '|'];

/**
 * The CSV delimiter, from the header line only (quoted text ignored); a comma by default.
 * SheetJS's own sniffing looks further into the file, so a one-column CSV whose text has ";" was split.
 */
export function detectCsvDelimiter(text: string): string {
  let inQuotes = false;
  const counts = new Map(CSV_DELIMITERS.map((delimiter) => [delimiter, 0]));
  for (const char of text) {
    if (char === '"') inQuotes = !inQuotes;
    else if (!inQuotes && (char === '\n' || char === '\r')) break;
    else if (!inQuotes && counts.has(char)) counts.set(char, (counts.get(char) ?? 0) + 1);
  }
  const [best, bestCount] = [...counts].reduce((a, b) => (b[1] > a[1] ? b : a));
  return bestCount > 0 ? best : ',';
}

/**
 * Walks CSV text field by field the way SheetJS parses it: a field that starts with a quote runs to its closing
 * quote (other quotes are text), and "\r\n", "\n" and a lone "\r" end a record. Calls `field` with each field's
 * range and, for the last field of a record, where the next record starts (-1 for other fields); stops when it
 * returns true. A record that runs to the end of the text ends there.
 */
function walkCsv(
  text: string,
  delimiter: string,
  from: number,
  to: number,
  field: (start: number, end: number, next: number) => boolean | void,
) {
  const separator = delimiter.charCodeAt(0);
  let start = from;
  let recordStart = from;
  let fieldStart = true;
  let quoted = false;
  let inQuotes = false;
  for (let index = from; index < to; index += 1) {
    const code = text.charCodeAt(index);
    if (fieldStart) {
      quoted = code === 34;
      fieldStart = false;
    }
    if (code === 34 && quoted) {
      inQuotes = !inQuotes;
      continue;
    }
    if (inQuotes || (code !== separator && code !== 10 && code !== 13)) continue;
    fieldStart = true;
    quoted = false;
    if (code === separator) {
      if (field(start, index, -1)) return;
      start = index + 1;
      continue;
    }
    const next = code === 13 && text.charCodeAt(index + 1) === 10 ? index + 2 : index + 1;
    if (field(start, index, next)) return;
    start = recordStart = next;
    index = next - 1;
  }
  if (recordStart < to) field(start, to, to);
}

/**
 * A CSV field's text as SheetJS gives it: line breaks "\r\n" become "\n", and a field in quotes loses them,
 * with "" inside it as ".
 */
function csvValue(text: string, start: number, end: number) {
  let value = text.slice(start, end);
  if (value.includes('\r\n')) value = value.replace(/\r\n/g, '\n');
  if (value.length > 1 && value.charCodeAt(0) === 34 && value.charCodeAt(value.length - 1) === 34) {
    value = value.slice(1, -1).replace(/""/g, '"');
  } else if (value === '"') value = '';
  return value;
}

/**
 * Scans CSV text the way SheetJS parses it (see walkCsv), and a blank last line isn't a record. Counts the
 * records, and says where to cut so that at most `maxRows` records and `maxCells` fields are read: fields, not
 * header columns, so a narrow first line can't let a wide file past the budget.
 */
export function scanCsv(
  text: string,
  delimiter: string,
  maxRows: number,
  maxCells: number,
  from = 0,
): { records: number; kept: number; end: number } {
  let records = 0;
  let kept = 0;
  let cells = 0;
  let fields = 0;
  let end = text.length;
  let cut = false;
  let recordStart = from;
  walkCsv(text, delimiter, from, text.length, (_start, _end, next) => {
    fields += 1;
    if (next < 0) return;
    records += 1;
    if (!cut && kept < maxRows && cells + fields <= maxCells) {
      kept += 1;
      cells += fields;
    } else if (!cut) {
      cut = true;
      end = recordStart;
    }
    fields = 0;
    recordStart = next;
  });
  return { records, kept, end };
}

/**
 * Packs CSV records from `from` to `to` straight into cells, as packSheet packs what SheetJS reads (trailing
 * blank rows and columns dropped, at most `maxColumns` columns and `maxCharacters` of text), without SheetJS:
 * its cell objects took ten times the memory of the text. Also gives the widest record.
 */
export function packCsv(
  text: string,
  delimiter: string,
  from: number,
  to: number,
  maxColumns: number,
  maxCharacters: number,
): { cells: PackedCells; moreRows: boolean; moreColumns: boolean; widest: number } {
  let rowCount = 0;
  let columnCount = 0;
  let characters = 0;
  let moreRows = false;
  let moreColumns = false;
  let widest = 0;
  let row = 0;
  let column = 0;
  let rowCharacters = 0;
  let last = -1;
  let overflow = false;
  walkCsv(text, delimiter, from, to, (start, end, next) => {
    if (column < maxColumns || !overflow) {
      const value = csvValue(text, start, end);
      if (column < maxColumns) {
        rowCharacters += value.length;
        if (value.trim()) last = column;
      } else if (value.trim()) overflow = true;
    }
    column += 1;
    if (next < 0) return false;
    widest = Math.max(widest, column);
    if (last >= 0 || overflow) {
      if (characters + rowCharacters > maxCharacters) {
        moreRows = true;
        return true;
      }
      characters += rowCharacters;
      moreColumns ||= overflow;
      if (last >= 0) {
        rowCount = row + 1;
        columnCount = Math.max(columnCount, last + 1);
      }
    }
    row += 1;
    column = 0;
    rowCharacters = 0;
    last = -1;
    overflow = false;
    return false;
  });
  if (!rowCount) return { cells: emptyCells(), moreRows, moreColumns, widest };

  const total = rowCount * columnCount;
  const offsets = new Uint32Array(total + 1);
  const parts: string[] = [];
  let at = 0;
  let index = 0;
  row = 0;
  column = 0;
  walkCsv(text, delimiter, from, to, (start, end, next) => {
    if (column < columnCount) {
      const target = row * columnCount + column;
      while (index <= target) offsets[index++] = at;
      const value = csvValue(text, start, end);
      if (value) {
        parts.push(value);
        at += value.length;
      }
    }
    column += 1;
    if (next < 0) return false;
    row += 1;
    column = 0;
    return row >= rowCount;
  });
  while (index <= total) offsets[index++] = at;
  return { cells: { rowCount, columnCount, text: parts.join(''), offsets, keys: null }, moreRows, moreColumns, widest };
}

/** CSV bytes as text: UTF-8, UTF-16 with a byte order mark, or Windows-1252, as Excel saves CSV on Windows. */
export function decodeText(bytes: Uint8Array): string {
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder('utf-16le').decode(bytes);
  if (bytes[0] === 0xfe && bytes[1] === 0xff) return new TextDecoder('utf-16be').decode(bytes);
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder('windows-1252').decode(bytes);
  }
}

/** A sheet's size from its range: rows and columns counted from A1. */
function extent(ref: string | undefined, XLSX: Xlsx) {
  if (!ref) return { rows: 0, columns: 0 };
  const range = XLSX.utils.decode_range(ref);
  return { rows: range.e.r + 1, columns: range.e.c + 1 };
}

/**
 * Packs a dense SheetJS sheet into one string and offsets, from A1, keeping at most `maxRows` × `maxColumns`
 * and `maxCharacters` of text. Trailing blank rows and columns are dropped, as in `tidyRows`. Number and date
 * cells keep their value, so formatted text like "11/14/26" still sorts as a date. Also says whether cells with
 * text were left out: a sheet's recorded size often counts formatted but empty rows, so it can't tell.
 */
export function packSheet(
  XLSX: Xlsx,
  sheet: WorkSheet | undefined,
  maxRows: number,
  maxColumns: number,
  maxCharacters = Number.POSITIVE_INFINITY,
): { cells: PackedCells; moreRows: boolean; moreColumns: boolean } {
  // A dense sheet is an array of rows, each an array of cells, with the `!ref` keys on it.
  const data = (sheet ?? []) as unknown as ((CellObject | undefined)[] | undefined)[];
  const textOf = (cell: CellObject | undefined) => (cell && cell.t !== 'z' ? XLSX.utils.format_cell(cell) : '');
  const hasText = (cells: (CellObject | undefined)[] | undefined, from: number) => {
    for (let column = from; column < (cells?.length ?? 0); column += 1) if (textOf(cells?.[column]).trim()) return true;
    return false;
  };

  let rowCount = 0;
  let columnCount = 0;
  let characters = 0;
  let moreColumns = false;
  let moreRows = false;
  const rowLimit = Math.min(maxRows, data.length);
  for (let row = 0; row < rowLimit; row += 1) {
    const cells = data[row];
    if (!cells) continue;
    const width = Math.min(cells.length, maxColumns);
    let rowCharacters = 0;
    let last = -1;
    for (let column = 0; column < width; column += 1) {
      const text = textOf(cells[column]);
      rowCharacters += text.length;
      if (text.trim()) last = column;
    }
    const overflow = cells.length > maxColumns && hasText(cells, maxColumns);
    if (last < 0 && !overflow) continue;
    if (characters + rowCharacters > maxCharacters) {
      moreRows = true;
      break;
    }
    characters += rowCharacters;
    moreColumns ||= overflow;
    if (last >= 0) {
      rowCount = row + 1;
      columnCount = Math.max(columnCount, last + 1);
    }
  }
  for (let row = rowLimit; row < data.length && !moreRows; row += 1) moreRows = hasText(data[row], 0);
  if (!rowCount) return { cells: emptyCells(), moreRows, moreColumns };

  const total = rowCount * columnCount;
  const offsets = new Uint32Array(total + 1);
  let keys: Float64Array | null = null;
  const parts: string[] = [];
  let at = 0;
  for (let row = 0; row < rowCount; row += 1) {
    const cells = data[row];
    for (let column = 0; column < columnCount; column += 1) {
      const index = row * columnCount + column;
      const cell = cells?.[column];
      const text = textOf(cell);
      offsets[index] = at;
      if (text) {
        parts.push(text);
        at += text.length;
      }
      // A formula without a cached result has no value.
      const value =
        cell?.t === 'n' && typeof cell.v === 'number'
          ? cell.v
          : cell?.t === 'd' && cell.v instanceof Date
            ? cell.v.getTime()
            : NaN;
      if (!Number.isNaN(value)) {
        keys ??= new Float64Array(total).fill(NaN);
        keys[index] = value;
      }
    }
  }
  offsets[total] = at;
  return { cells: { rowCount, columnCount, text: parts.join(''), offsets, keys }, moreRows, moreColumns };
}

// Formulas aren't shown, so SheetJS doesn't keep them.
const BASE = { type: 'array', dense: true, cellDates: true, cellHTML: false, cellFormula: false } as const;

function readCsv(bytes: Uint8Array, limits: SheetLimits): ReadSheet {
  const text = decodeText(bytes);
  // A first line "sep=;" names the delimiter, as Excel writes it; SheetJS skips that line.
  const sepLine = /^sep=(.)(?:\r\n|\r|\n)/.exec(text);
  const delimiter = sepLine ? sepLine[1] : detectCsvDelimiter(text);
  const from = sepLine?.[0].length ?? 0;
  const { records, kept, end } = scanCsv(text, delimiter, limits.rows, limits.cells, from);
  // Cell text is kept as it is: no date or number guessing on CSV.
  const { cells, moreRows, moreColumns, widest } = packCsv(
    text,
    delimiter,
    from,
    end,
    limits.columns,
    limits.characters,
  );
  return {
    name: 'Sheet1',
    cells,
    totalRows: records,
    totalColumns: Math.max(cells.columnCount, widest),
    rowsCut: records > kept || moreRows,
    columnsCut: moreColumns,
  };
}

type SheetSize = { rows: number; columns: number };

/** A tag's attributes, by their names as written (`r:id` keeps its prefix). */
const attributes = (tag: string) => {
  const found: Record<string, string> = {};
  for (const [, name, value] of tag.matchAll(/([\w:.-]+)\s*=\s*"([^"]*)"/g)) found[name] = value;
  return found;
};

/** A relationship target as a package path, relative to the part that names it. */
const resolvePart = (from: string, target: string) => {
  const parts = target.startsWith('/') ? [] : from.split('/').slice(0, -1);
  for (const part of target.split('/')) {
    if (part === '..') parts.pop();
    else if (part && part !== '.') parts.push(part);
  }
  return parts.join('/');
};

const ofType = (type: string) => (relationship: Record<string, string>) =>
  (relationship.Type ?? '').endsWith(`/${type}`);

/**
 * The highest row count that keeps every sheet within `cells`, each sheet taking up to that many rows. SheetJS
 * builds every column of a row it reads, not only the columns shown, so all of them count.
 */
function rowsWithin(sizes: readonly SheetSize[], maxRows: number, cells: number) {
  const cellsUpTo = (rows: number) =>
    sizes.reduce((sum, size) => sum + Math.min(size.rows, rows) * Math.max(1, size.columns), 0);
  let low = 0;
  let high = maxRows;
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if (cellsUpTo(middle) <= cells) low = middle;
    else high = middle - 1;
  }
  return low;
}

/**
 * Packs each sheet SheetJS read, up to `rows` rows, and drops SheetJS's copy as it goes. `recorded` holds each
 * sheet's size where the file says it and `cut` whether rows were left out before SheetJS read it, both by
 * position, matched only when there is one for every sheet.
 */
function packBook(
  XLSX: Xlsx,
  book: WorkBook,
  rows: number,
  limits: SheetLimits,
  recorded: readonly SheetSize[] = [],
  cut: readonly boolean[] = [],
): ReadSheet[] {
  if (!book.SheetNames.length) throw new Error(NO_SHEETS);
  const matched = recorded.length === book.SheetNames.length;
  let characters = limits.characters;
  return book.SheetNames.map((name, index) => {
    const sheet = book.Sheets[name];
    const { cells, moreRows, moreColumns } = packSheet(XLSX, sheet, rows, limits.columns, characters);
    characters -= cells.text.length;
    // SheetJS's copy of the sheet is no longer needed.
    delete book.Sheets[name];
    const size = matched ? recorded[index] : undefined;
    const more = moreRows || (matched && Boolean(cut[index]));
    return {
      name,
      cells,
      // Rows past the limit only show there are more; how many, only the file says.
      totalRows: more
        ? size && Number.isFinite(size.rows) && size.rows > cells.rowCount
          ? size.rows
          : null
        : cells.rowCount,
      totalColumns: moreColumns
        ? Math.max(size?.columns ?? 0, extent(sheet?.['!ref'], XLSX).columns, limits.columns + 1)
        : cells.columnCount,
      rowsCut: more,
      columnsCut: moreColumns,
    };
  });
}

const EMPTY_SHARED_STRINGS = new TextEncoder().encode(
  '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" count="0" uniqueCount="0"></sst>',
);

/**
 * The package as SheetJS will read it: each worksheet cut to `limits` with its shared strings made inline, and
 * then an empty shared-strings table. The cells and MAX_SHEET_XML budgets run across the sheets, smallest sheet
 * first, each taking an even share of what is left, so a small sheet is whole and the large ones split the rest
 * (inline strings can make a sheet's XML longer than it is in the file). Parts that didn't change keep their
 * compressed bytes.
 */
async function cutPackage(
  bytes: Uint8Array,
  entries: ZipEntry[],
  sheets: readonly { part?: ZipEntry }[],
  table: ZipEntry | undefined,
  limits: SheetLimits,
): Promise<{ zip: Uint8Array; cut: boolean[] }> {
  const strings: SharedStrings | undefined = table ? await sharedStrings(table) : undefined;
  const replaced = new Map<ZipEntry, Uint8Array>();
  const cut = sheets.map(() => false);
  const order = sheets
    .map(({ part }, index) => ({ part, index }))
    .filter((sheet): sheet is { part: ZipEntry; index: number } => Boolean(sheet.part))
    .sort((a, b) => a.part.size - b.part.size);
  let cells = limits.cells;
  let xml = MAX_SHEET_XML;
  let sharedLeft = false;
  for (const [done, { part, index }] of order.entries()) {
    const left = order.length - done;
    const sheet = await rewriteSheet(
      part,
      { rows: limits.rows, cells: Math.floor(cells / left), bytes: Math.floor(xml / left) },
      strings,
    );
    cells -= sheet.cells;
    xml -= sheet.xml.length;
    sharedLeft ||= sheet.sharedLeft;
    cut[index] = sheet.cut;
    if (sheet.cut || strings) replaced.set(part, sheet.xml);
  }
  // Where a shared-string cell couldn't be made inline, SheetJS still reads the table.
  if (table && strings && !sharedLeft) replaced.set(table, EMPTY_SHARED_STRINGS);
  if (!replaced.size) return { zip: bytes, cut };
  const zip = writeZip(
    entries.map((part) => {
      const data = replaced.get(part);
      return data ? { nameBytes: part.nameBytes, method: 0, size: data.length, data } : part;
    }),
  );
  return { zip, cut };
}

/**
 * Reads an .xlsx package by cutting each sheet's XML first (see spreadsheetZip.ts), so SheetJS only ever holds
 * the rows that will be shown. Each sheet's recorded size, from the `<dimension>` at the top of its XML, shares
 * the cell budget out by rows, as for any workbook. Null where this can't be done (a browser without
 * DecompressionStream, an unusual package): SheetJS reads it whole then.
 */
async function readPackage(XLSX: Xlsx, bytes: Uint8Array, limits: SheetLimits): Promise<ReadSheet[] | null> {
  const entries = canInflate() ? zipEntries(bytes) : null;
  if (!entries) return null;
  const byName = new Map(entries.map((entry) => [entry.name.replace(/^\/+/, '').toLowerCase(), entry]));
  const entry = (path: string) => byName.get(path.toLowerCase());
  const text = async (path: string, limit?: number) => {
    const found = entry(path);
    return found ? entryText(found, limit) : null;
  };
  const relationships = async (part: string) => {
    const slash = part.lastIndexOf('/');
    const xml = (await text(`${part.slice(0, slash + 1)}_rels/${part.slice(slash + 1)}.rels`)) ?? '';
    return [...xml.matchAll(/<(?:\w+:)?Relationship\b[^>]*>/g)].map(([tag]) => attributes(tag));
  };

  const office = (await relationships('')).find(ofType('officeDocument'));
  const workbook = office ? resolvePart('', office.Target ?? '') : 'xl/workbook.xml';
  const workbookXml = await text(workbook);
  if (!workbookXml) return null;
  const links = await relationships(workbook);

  // The shared-strings table is held as it is in the file while sheets are rewritten.
  const sharedLink = links.find(ofType('sharedStrings'));
  const table = sharedLink && entry(resolvePart(workbook, sharedLink.Target ?? ''));
  if (table) {
    const unique = /<(?:\w+:)?sst\b[^>]*\buniqueCount="(\d+)"/.exec(await entryText(table, 4096));
    if (table.size > MAX_SHARED_STRINGS_BYTES || Number(unique?.[1] ?? 0) > MAX_SHARED_STRINGS) {
      throw new Error(TOO_LARGE);
    }
  }

  // Each sheet in the workbook's order, which is SheetJS's order too.
  const sheets: { part?: ZipEntry; size: SheetSize }[] = [];
  for (const [tag] of workbookXml.matchAll(/<(?:\w+:)?sheet\b[^>]*>/g)) {
    const id = Object.entries(attributes(tag)).find(([name]) => /:id$/.test(name))?.[1];
    const link = links.find((relationship) => relationship.Id === id);
    const part = link && entry(resolvePart(workbook, link.Target ?? ''));
    if (!link || !part) return null;
    // A chart or dialog sheet has no cells.
    if (!ofType('worksheet')(link)) {
      sheets.push({ size: { rows: 0, columns: 0 } });
      continue;
    }
    const head = await entryText(part, 4096);
    const ref = /<(?:\w+:)?dimension\b[^>]*\bref="([A-Z]+\d+:[A-Z]+\d+)"/i.exec(head)?.[1];
    // A one-cell or missing ref is what writers that don't track the size put: its width is guessed from the
    // cells at the top, and its length is as long as the budget allows.
    const columns = Math.max(
      1,
      ...[...head.matchAll(/<(?:\w+:)?c\b[^>]*\br="([A-Z]+)\d+"/g)].map(
        ([, letters]) => XLSX.utils.decode_col(letters) + 1,
      ),
    );
    sheets.push({ part, size: ref ? extent(ref, XLSX) : { rows: Number.POSITIVE_INFINITY, columns } });
  }
  if (!sheets.length) return null;

  const sizes = sheets.map(({ size }) => size);
  const rows = rowsWithin(sizes, limits.rows, limits.cells);
  // One row past the limit shows whether there is more.
  const { zip, cut } = await cutPackage(bytes, entries, sheets, table, { ...limits, rows: rows + 1 });
  const book = XLSX.read(zip, { ...BASE, sheetRows: rows + 1 });
  return packBook(XLSX, book, rows, limits, sizes, cut);
}

/**
 * Reads a workbook SheetJS reads whole: an .xls file, or an .xlsx package that couldn't be cut first. A first
 * pass reads two rows of each sheet for its recorded size (SheetJS goes through the whole file but keeps no
 * cells). Then every sheet is read up to the one row count that keeps the workbook within `cells`.
 */
function readBook(
  XLSX: Xlsx,
  bytes: Uint8Array,
  limits: SheetLimits,
  cells: number,
  type: 'array' | 'buffer' = 'array',
): ReadSheet[] {
  const probe = XLSX.read(bytes, { ...BASE, type, sheetRows: 2 });
  const sizes = probe.SheetNames.map((name) => {
    const sheet = probe.Sheets[name];
    const full = sheet?.['!fullref'] as string | undefined;
    const size = extent(full ?? sheet?.['!ref'], XLSX);
    // Past two rows the size is recorded. Two rows may be all there is, or a file that records no size.
    return Boolean(full) || size.rows < 2 ? size : { rows: Number.POSITIVE_INFINITY, columns: size.columns };
  });
  const rows = rowsWithin(sizes, limits.rows, cells);
  // One row past the limit shows whether there is more.
  const book = XLSX.read(bytes, { ...BASE, type, sheetRows: rows + 1 });
  return packBook(XLSX, book, rows, limits, sizes);
}

/** How HTML and SpreadsheetML (XML) files hold their sheets and rows. */
const MARKUP = {
  html: {
    sheet: /<table[\s>]/gi,
    end: /<\/table\s*>/gi,
    row: /<tr[\s>]/gi,
    close: () => '</table>',
  },
  xml: {
    sheet: /<(?:([\w.-]+):)?Worksheet[\s>]/g,
    end: /<\/(?:[\w.-]+:)?Worksheet\s*>/g,
    row: /<(?:[\w.-]+:)?Row[\s>/]/g,
    close: (prefix: string) => `</${prefix}Table></${prefix}Worksheet>`,
  },
};

/**
 * Cuts each sheet (an HTML table, or a SpreadsheetML worksheet) after `maxRows` rows, and every sheet once the
 * text kept passes `maxCharacters`, always keeping a sheet's first row. Returns the text and, for each sheet,
 * its rows and whether rows were left out.
 */
export function cutMarkup(text: string, kind: keyof typeof MARKUP, maxRows: number, maxCharacters: number) {
  const { sheet, end, row, close } = MARKUP[kind];
  const parts: string[] = [];
  const rows: number[] = [];
  const cut: boolean[] = [];
  let at = 0;
  let kept = 0;
  for (;;) {
    sheet.lastIndex = at;
    const open = sheet.exec(text);
    if (!open) break;
    end.lastIndex = open.index;
    const closing = end.exec(text);
    const sheetEnd = closing ? closing.index + closing[0].length : text.length;
    let count = 0;
    let cutAt = -1;
    row.lastIndex = open.index;
    for (let match = row.exec(text); match && match.index < sheetEnd; match = row.exec(text)) {
      if (cutAt < 0 && count > 0 && (count >= maxRows || kept + match.index - at > maxCharacters)) cutAt = match.index;
      count += 1;
    }
    rows.push(count);
    cut.push(cutAt >= 0);
    const keep = cutAt >= 0 ? cutAt : sheetEnd;
    parts.push(text.slice(at, keep));
    if (cutAt >= 0) parts.push(close(open[1] ? `${open[1]}:` : ''));
    kept += keep - at;
    at = sheetEnd;
  }
  parts.push(text.slice(at));
  return { text: parts.join(''), rows, cut };
}

/**
 * Reads an .xls file that is really HTML, SpreadsheetML (XML) or delimited text, as some systems export. SheetJS
 * decodes such text a character at a time in a browser, at about 34 bytes of memory a character, so the text is
 * cut to MAX_MARKUP_CHARACTERS first. Delimited text is read as CSV.
 */
function readMarkup(XLSX: Xlsx, bytes: Uint8Array, limits: SheetLimits): ReadSheet[] {
  const text = decodeText(bytes);
  const start = text.search(/\S/);
  if (start < 0 || text[start] !== '<') return [readCsv(bytes, limits)];
  // As SheetJS tells them apart.
  const opening = text.slice(start, start + 1024).toLowerCase();
  const html =
    !opening.includes('<?xml') &&
    ['html', 'table', 'head', 'meta', 'script', 'style', 'div'].some((tag) => opening.includes(`<${tag}`));
  const markup = cutMarkup(text, html ? 'html' : 'xml', limits.rows + 1, MAX_MARKUP_CHARACTERS);
  // Text with no sheets to cut at is only read when it is small.
  if (markup.text.length > MAX_MARKUP_CHARACTERS * 1.25) throw new Error(TOO_LARGE);
  const book = XLSX.read(markup.text, {
    type: 'string',
    dense: true,
    cellDates: true,
    cellHTML: false,
    sheetRows: limits.rows + 1,
  });
  const recorded = markup.rows.map((rows) => ({ rows, columns: 0 }));
  return packBook(XLSX, book, limits.rows, limits, recorded, markup.cut);
}

/**
 * Reads a workbook within `limits`, by what its first bytes say it is, not its name: a zip package (.xlsx), an
 * OLE container (.xls, or an encrypted .xlsx), or for .xls also a bare BIFF stream (the oldest .xls files) and
 * the HTML, XML and text that some systems export under that name.
 */
export async function readWorkbook(
  XLSX: Xlsx,
  bytes: Uint8Array,
  format: SpreadsheetFormat,
  limits: SheetLimits = LIMITS,
): Promise<ReadSheet[]> {
  if (format === 'csv') return [readCsv(bytes, limits)];
  const signature = Array.from(bytes.subarray(0, 4)).join();
  if (signature === '80,75,3,4')
    return (await readPackage(XLSX, bytes, limits)) ?? readBook(XLSX, bytes, limits, limits.cells);
  if (signature === '208,207,17,224') {
    const ole = oleWorkbook(bytes);
    if (ole.type === 'encrypted') throw new Error(PASSWORD);
    const cells = Math.floor(limits.cells * XLS_CELL_SHARE);
    // SheetJS reads a bare workbook stream given as 'buffer' in place, and as 'array' copies it into an array.
    return ole.type === 'workbook'
      ? readBook(XLSX, ole.bytes, limits, cells, 'buffer')
      : readBook(XLSX, bytes, limits, cells);
  }
  if (format === 'xlsx') throw new Error(UNREADABLE);
  // A bare BIFF 2–4 workbook stream, as the oldest Excel versions save .xls files.
  if (bytes[0] === 0x09 && bytes[1] <= 0x08) {
    return readBook(XLSX, bytes, limits, Math.floor(limits.cells * XLS_CELL_SHARE), 'buffer');
  }
  // Text has no NUL bytes, unless it is UTF-16 with a byte order mark.
  const head = bytes.subarray(0, 1024);
  const utf16 = (head[0] === 0xff && head[1] === 0xfe) || (head[0] === 0xfe && head[1] === 0xff);
  if (!utf16 && head.includes(0)) return readBook(XLSX, bytes, limits, Math.floor(limits.cells * XLS_CELL_SHARE));
  return readMarkup(XLSX, bytes, limits);
}

/** An .xlsx file of the sheets, as bytes. */
export function writeWorkbook(XLSX: Xlsx, sheets: readonly { name: string; rows: string[][] }[]): ArrayBuffer {
  const book = XLSX.utils.book_new();
  for (const sheet of sheets) XLSX.utils.book_append_sheet(book, XLSX.utils.aoa_to_sheet(sheet.rows), sheet.name);
  return XLSX.write(book, { type: 'array', bookType: 'xlsx', compression: true }) as ArrayBuffer;
}

/** Messages to and from the reader worker. */
export type XlsxRequest =
  | { type: 'read'; data: ArrayBuffer; format: SpreadsheetFormat }
  | { type: 'write'; sheets: { name: string; rows: string[][] }[] };

export type XlsxReply = { type: 'read'; sheets: ReadSheet[] } | { type: 'write'; data: ArrayBuffer };

/** Runs a request and lists the buffers its reply can hand over without copying. */
export async function handleXlsx(
  XLSX: Xlsx,
  request: XlsxRequest,
): Promise<{ reply: XlsxReply; transfer: ArrayBuffer[] }> {
  if (request.type === 'write') {
    const data = writeWorkbook(XLSX, request.sheets);
    return { reply: { type: 'write', data }, transfer: [data] };
  }
  let sheets: ReadSheet[];
  try {
    sheets = await readWorkbook(XLSX, new Uint8Array(request.data), request.format);
  } catch (error) {
    if (error instanceof RangeError) throw new Error(TOO_LARGE);
    if (error instanceof Error && /password/i.test(error.message)) throw new Error(PASSWORD);
    if (error instanceof Error && (error.message === TOO_LARGE || error.message === NO_SHEETS)) throw error;
    throw new Error(UNREADABLE);
  }
  const transfer = sheets.flatMap(({ cells }) =>
    cells.keys
      ? [cells.offsets.buffer as ArrayBuffer, cells.keys.buffer as ArrayBuffer]
      : [cells.offsets.buffer as ArrayBuffer],
  );
  return { reply: { type: 'read', sheets }, transfer };
}

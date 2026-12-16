import type { Sheet } from './Spreadsheet.schema';

/** Preview limits (as in zoolander's SpreadsheetRenderer): parsing stops past them and the grid says so. */
export const MAX_ROWS = 500;
export const MAX_COLUMNS = 50;
/**
 * Largest file read, 15 MB (Valyx's upload limit). SheetJS reads a whole file on the page's main thread, whatever
 * `sheetRows` says: 15 MB takes about half a second, and much more could freeze or crash the tab.
 */
export const MAX_FILE_BYTES = 15 * 1024 * 1024;

const TOO_LARGE = 'This file is too large to show.';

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
export type LinkTarget =
  { kind: 'cell'; sheet: string | null; row: number; column: number } | { kind: 'url'; href: string };

/** 0 → A, 25 → Z, 26 → AA. */
export function columnLetter(index: number): string {
  let letters = '';
  for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26)) {
    letters = String.fromCharCode(65 + ((n - 1) % 26)) + letters;
  }
  return letters;
}

/** "B4" → { row: 3, column: 1 } (zero-based), or null. */
export function parseAddress(address: string): { row: number; column: number } | null {
  const match = /^([A-Z]{1,3})([1-9]\d*)$/.exec(address);
  if (!match) return null;
  const column = [...match[1]].reduce((sum, letter) => sum * 26 + letter.charCodeAt(0) - 64, 0) - 1;
  return { row: Number(match[2]) - 1, column };
}

/**
 * Reads a hyperlink's target. In-workbook links are "#Sheet!A1", "#'Sheet name'!$B$4:$C$9" or "#A1" (same sheet);
 * a range opens on its first cell, and a sheet link to something other than a cell (a column, a name) opens on A1.
 * Web and mail links are kept; anything else (local files, scripts, defined names alone) is not followed.
 */
export function resolveLink(target: string): LinkTarget | null {
  const text = target.trim();
  if (/^(https?:|mailto:)/i.test(text)) return { kind: 'url', href: text };
  if (!text.startsWith('#')) return null;
  const location = text.slice(1);
  // Sheet names can't hold "!" unquoted and cell references never do, so the last "!" splits the two.
  const bang = location.lastIndexOf('!');
  const sheetPart = bang >= 0 ? location.slice(0, bang) : null;
  const cellPart = (bang >= 0 ? location.slice(bang + 1) : location).split(':')[0].replace(/\$/g, '').toUpperCase();
  const sheet = sheetPart === null ? null : (/^'(.+)'$/s.exec(sheetPart)?.[1].replace(/''/g, "'") ?? sheetPart);
  const cell = parseAddress(cellPart) ?? (sheet ? { row: 0, column: 0 } : null);
  return cell && sheet !== '' ? { kind: 'cell', sheet, ...cell } : null;
}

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

const MIME_FORMATS: Record<string, SpreadsheetFormat> = {
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
  'application/vnd.ms-excel': 'xls',
  'text/csv': 'csv',
};

/** The explicit format, else the file name's extension, else the MIME type (attachments often come as octet-stream). */
export function resolveFormat(source: {
  format?: SpreadsheetFormat;
  fileName?: string;
  mimeType?: string | null;
}): SpreadsheetFormat | null {
  if (source.format) return source.format;
  const extension = /\.([a-z0-9]+)$/i.exec(source.fileName ?? '')?.[1]?.toLowerCase();
  if (extension === 'xlsx' || extension === 'xls' || extension === 'csv') return extension;
  const mimeType = (source.mimeType ?? '').toLowerCase().split(';')[0].trim();
  return MIME_FORMATS[mimeType] ?? null;
}

/**
 * Rectangular rows: every row as long as the widest, with trailing blank rows and columns dropped.
 * This is the shape the grid shows and the value carries.
 */
export function tidyRows(rows: readonly (readonly string[])[]): string[][] {
  let lastRow = rows.length - 1;
  while (lastRow >= 0 && rows[lastRow].every((cell) => cell.trim() === '')) lastRow -= 1;
  const kept = rows.slice(0, lastRow + 1);
  let width = 0;
  for (const row of kept) {
    for (let column = row.length - 1; column >= width; column -= 1) {
      if (row[column]?.trim()) {
        width = column + 1;
        break;
      }
    }
  }
  return kept.map((row) => Array.from({ length: width }, (_, column) => row[column] ?? ''));
}

/** Clipboard text from a spreadsheet (tab-separated lines) as rows of cells. */
export function parseClipboard(text: string): string[][] {
  return text
    .replace(/\r\n?/g, '\n')
    .replace(/\n$/, '')
    .split('\n')
    .map((line) => line.split('\t'));
}

function statusMessage(status: number) {
  if (status === 400) return 'This file isn’t available.';
  if (status === 401) return 'Your session has expired. Sign in again to see this file.';
  if (status === 403) return 'You don’t have access to this file.';
  if (status === 404) return 'This file is no longer available.';
  if (status === 413) return TOO_LARGE;
  if (status === 429) return 'Too many requests. Try again in a minute.';
  if (status >= 500) return 'The server couldn’t send this file. Try again.';
  return 'Could not load this file.';
}

type XlsxModule = typeof import('xlsx');

// Loaded on first use, so SheetJS stays out of the main bundle.
const loadXlsx = (): Promise<XlsxModule> => import('xlsx');

function readSheet(XLSX: XlsxModule, name: string, sheet: import('xlsx').WorkSheet | undefined): LoadedSheet {
  if (!sheet?.['!ref']) return { name, rows: [], totalRows: 0, totalColumns: 0, truncated: false };
  const range = XLSX.utils.decode_range(sheet['!ref']);
  // `sheetRows` stops parsing past the limit; XLSX and XLS readers record the real extent in `!fullref`.
  const fullRef = sheet['!fullref'] as string | undefined;
  const full = fullRef ? XLSX.utils.decode_range(fullRef) : null;
  const lastRow = Math.min(range.e.r, MAX_ROWS - 1);
  const lastColumn = Math.min(range.e.c, MAX_COLUMNS - 1);
  // Always from A1, so addresses match the file even when the data starts lower down.
  const parsed = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
    header: 1,
    raw: false, // formatted text, so dates and number formats read as they do in Excel
    defval: '',
    blankrows: true,
    range: { s: { r: 0, c: 0 }, e: { r: lastRow, c: lastColumn } },
  });
  const rows = Array.from({ length: lastRow + 1 }, (_, row) =>
    Array.from({ length: lastColumn + 1 }, (_, column) => String(parsed[row]?.[column] ?? '')),
  );
  const totalColumns = (full ?? range).e.c + 1;
  // Parsing stops at MAX_ROWS + 1 rows, so reaching more than MAX_ROWS means there is more data.
  const rowsCut = range.e.r + 1 > MAX_ROWS || (full !== null && full.e.r > lastRow);
  const links: Record<string, string> = {};
  for (const key of Object.keys(sheet)) {
    const target = key.startsWith('!') ? undefined : (sheet[key] as import('xlsx').CellObject).l?.Target;
    if (!target) continue;
    const { r, c } = XLSX.utils.decode_cell(key);
    if (r <= lastRow && c <= lastColumn) links[key] = target;
  }
  return {
    name,
    rows: tidyRows(rows),
    totalRows: full ? full.e.r + 1 : rowsCut ? null : range.e.r + 1,
    totalColumns,
    truncated: rowsCut || totalColumns > MAX_COLUMNS,
    ...(Object.keys(links).length ? { links } : {}),
  };
}

/** Fetches and reads a workbook. Errors carry a message fit to show. */
export async function loadWorkbook(
  src: string,
  source: { format?: SpreadsheetFormat; fileName?: string },
  signal?: AbortSignal,
): Promise<LoadedSheet[]> {
  let response: Response;
  try {
    response = await fetch(src, { credentials: 'include', signal });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new Error('Could not load this file.');
  }
  if (!response.ok) throw new Error(statusMessage(response.status));
  const mimeType = response.headers.get('content-type');
  // A sign-in or error page served with 200 (e.g. after the session expired) would otherwise be read as CSV text.
  if (/^\s*(text\/html|application\/xhtml\+xml)\b/i.test(mimeType ?? '')) {
    await response.body?.cancel();
    throw new Error('The link opened a web page, not the file. Sign in again or try later.');
  }
  const format = resolveFormat({ ...source, mimeType });
  if (!format) {
    await response.body?.cancel();
    throw new Error('This file type can’t be shown as a spreadsheet.');
  }
  // Stop before downloading a file that is too large, when the server says its size; else check what came.
  if (Number(response.headers.get('content-length')) > MAX_FILE_BYTES) {
    await response.body?.cancel();
    throw new Error(TOO_LARGE);
  }
  const bytes = await response.arrayBuffer();
  if (bytes.byteLength > MAX_FILE_BYTES) throw new Error(TOO_LARGE);

  const XLSX = await loadXlsx();
  const options = { sheetRows: MAX_ROWS + 1, cellDates: true };
  let workbook: import('xlsx').WorkBook;
  try {
    if (format === 'csv') {
      // Decode as UTF-8 here and keep cell text verbatim: no date or number guessing on CSV.
      const text = new TextDecoder().decode(bytes);
      workbook = XLSX.read(text, { ...options, type: 'string', raw: true, FS: detectCsvDelimiter(text) });
    } else {
      workbook = XLSX.read(bytes, { ...options, type: 'array' });
    }
  } catch {
    throw new Error('This file couldn’t be read as a spreadsheet.');
  }
  if (!workbook.SheetNames.length) throw new Error('This workbook has no sheets.');
  return workbook.SheetNames.map((name) => readSheet(XLSX, name, workbook.Sheets[name]));
}

/** Saves the sheets as an .xlsx file in the browser. */
export async function downloadWorkbook(sheets: readonly Sheet[], fileName: string) {
  const XLSX = await loadXlsx();
  const workbook = XLSX.utils.book_new();
  for (const sheet of sheets) {
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet(sheet.rows), sheet.name);
  }
  XLSX.writeFile(workbook, fileName, { bookType: 'xlsx', compression: true });
}

/** "report.csv" → "report-edited.xlsx". */
export function editedFileName(fileName: string | undefined) {
  const base = (fileName ?? 'spreadsheet').replace(/\.(xlsx|xls|csv)$/i, '');
  return `${base}-edited.xlsx`;
}

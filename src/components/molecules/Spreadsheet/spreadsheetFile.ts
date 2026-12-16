import { packedCells, type SheetCells } from './sheetCells';
import type { Sheet } from './Spreadsheet.schema';
import { LIMITS, MAX_FILE_BYTES, TOO_LARGE, type SpreadsheetFormat } from './spreadsheetRead';
import { runXlsx } from './spreadsheetWorkers';

export { detectCsvDelimiter, type SpreadsheetFormat } from './spreadsheetRead';

/** What the grid shows of a file: past these, reading stops and the grid says so. See `SheetLimits`. */
export const MAX_ROWS = LIMITS.rows;
export const MAX_COLUMNS = LIMITS.columns;
export const MAX_CELLS = LIMITS.cells;

/**
 * Editing works on sheets up to this size. Every edit sends the whole workbook as the answer, so a larger
 * sheet is shown read-only, and a paste can't grow a sheet past it.
 */
export const MAX_EDIT_ROWS = 5_000;
export const MAX_EDIT_COLUMNS = 50;

/** A worksheet in the grid: its cells, and for one read from a file, how much the file really has. */
export type LoadedSheet = {
  name: string;
  cells: SheetCells;
  /** Rows in the file, or null when reading stopped early and the file doesn't record its size. */
  totalRows: number | null;
  totalColumns: number;
  rowsCut: boolean;
  columnsCut: boolean;
};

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
  if (status === 401) return 'Your session has expired. Sign in again to see this file.';
  if (status === 403) return 'You don’t have access to this file.';
  if (status === 404) return 'This file is no longer available.';
  if (status === 413) return 'This file is too large to show.';
  if (status >= 500) return 'The server couldn’t send this file. Try again.';
  return 'Could not load this file.';
}

/** Fetches a workbook and reads it in a worker. Errors carry a message fit to show. */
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
  if (!format) throw new Error('This file type can’t be shown as a spreadsheet.');
  if (Number(response.headers.get('content-length')) > MAX_FILE_BYTES) {
    await response.body?.cancel();
    throw new Error(TOO_LARGE);
  }

  const data = await response.arrayBuffer();
  if (data.byteLength > MAX_FILE_BYTES) throw new Error(TOO_LARGE);
  const reply = await runXlsx({ type: 'read', data, format }, [data], signal);
  if (reply.type !== 'read') throw new Error('Could not load this file.');
  return reply.sheets.map(({ cells, ...sheet }) => ({ ...sheet, cells: packedCells(cells) }));
}

/** Saves the sheets as an .xlsx file in the browser. The file is built in a worker. */
export async function downloadWorkbook(sheets: Sheet[], fileName: string) {
  const reply = await runXlsx({ type: 'write', sheets }, []);
  if (reply.type !== 'write') throw new Error('Couldn’t make the Excel file.');
  const url = URL.createObjectURL(
    new Blob([reply.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }),
  );
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.style.display = 'none';
  document.body.append(link);
  link.click();
  link.remove();
  // Revoked later: some browsers start reading the file only after the click returns.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/** "report.csv" → "report-edited.xlsx". */
export function editedFileName(fileName: string | undefined) {
  const base = (fileName ?? 'spreadsheet').replace(/\.(xlsx|xls|csv)$/i, '');
  return `${base}-edited.xlsx`;
}

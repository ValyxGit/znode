import { resolveFormat, type SpreadsheetFormat } from '@/lib/spreadsheetFormat';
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

const hasExtension = (name: string) => /\.[a-z][a-z0-9]{1,5}$/i.test(name);

/**
 * The file behind a cell with `href`, or null. With `isPreviewable`, an Excel or CSV file opens in the side panel, as in
 * FileAttachment. The type comes from the extension of the cell's text, else of the file's reference. When neither has
 * one ("View ledger", an uploaded file's id), `isPreviewable` is trusted and the response tells the type.
 */
export function cellFile(cell: DataTableCell | undefined, baseUrl = ''): DataTableFile | null {
  if (!cell || typeof cell === 'string' || !cell.href) return null;
  const name = cell.text.replace(/\s+/g, ' ').trim();
  const reference = new URLSearchParams(cell.href.slice(cell.href.indexOf('?'))).get('documentRef') ?? '';
  const typed = [name, reference].find(hasExtension);
  const format = typed === undefined ? null : resolveFormat({ fileName: typed });
  return {
    name,
    url: `${baseUrl}${cell.href}`,
    ...(format && { format }),
    preview: cell.isPreviewable === true && (format !== null || typed === undefined),
  };
}

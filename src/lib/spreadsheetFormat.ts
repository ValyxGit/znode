export type SpreadsheetFormat = 'xlsx' | 'xls' | 'csv';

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

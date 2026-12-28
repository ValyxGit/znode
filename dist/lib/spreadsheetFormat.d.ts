export type SpreadsheetFormat = 'xlsx' | 'xls' | 'csv';
/** The explicit format, else the file name's extension, else the MIME type (attachments often come as octet-stream). */
export declare function resolveFormat(source: {
    format?: SpreadsheetFormat;
    fileName?: string;
    mimeType?: string | null;
}): SpreadsheetFormat | null;
//# sourceMappingURL=spreadsheetFormat.d.ts.map
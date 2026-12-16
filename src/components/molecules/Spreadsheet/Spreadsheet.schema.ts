import { Type, type Static } from '@sinclair/typebox';
import { fieldProps, hostSupplied, type ComponentMeta } from '@/contract';

export const SheetSchema = Type.Object(
  {
    name: Type.String({ minLength: 1, maxLength: 31, description: 'Worksheet name, shown on its tab.' }),
    rows: Type.Array(Type.Array(Type.String()), {
      description: 'Cell text by row, starting at A1. The first row is pinned, like a header.',
    }),
  },
  { additionalProperties: false },
);

export const SpreadsheetValueSchema = Type.Array(SheetSchema, {
  minItems: 1,
  description: 'Every worksheet, with the user’s edits.',
});

export const SpreadsheetPropsSchema = fieldProps(SpreadsheetValueSchema, {
  src: Type.Optional(
    Type.String({
      ...hostSupplied,
      minLength: 1,
      description:
        'The .xlsx, .xls or .csv file to show when there is no `value`. Filled by the host, e.g. an object URL for an attachment it fetched.',
    }),
  ),
  fileName: Type.Optional(
    Type.String({
      minLength: 1,
      description: 'Names the download and, with no `format`, tells the file type from its extension.',
    }),
  ),
  format: Type.Optional(
    Type.Union([Type.Literal('xlsx'), Type.Literal('xls'), Type.Literal('csv')], {
      description: 'Type of `src`, when neither `fileName` nor the response says it.',
    }),
  ),
  allowEdit: Type.Optional(
    Type.Boolean({
      description:
        'Cells can be typed in, pasted into and cleared. Off by default: a read-only preview. Sheets over 5,000 rows or 50 columns stay read-only, because every edit sends the whole workbook.',
    }),
  ),
  activeSheet: Type.Optional(Type.String({ minLength: 1, description: 'Worksheet to open on. Default the first.' })),
  activeCell: Type.Optional(
    Type.String({
      pattern: '^[A-Z]{1,3}[1-9][0-9]*$',
      description: 'Cell to select at first, e.g. "B4" to point at evidence. Default A2, or A1 for a one-row sheet.',
    }),
  ),
  visibleRows: Type.Optional(
    Type.Integer({
      minimum: 3,
      maximum: 40,
      description: 'Rows shown before the grid scrolls, counting the pinned first row. Default 9.',
    }),
  ),
  allowDownload: Type.Optional(
    Type.Boolean({ description: 'Download button above the grid. Default true when there is something to download.' }),
  ),
  downloadLabel: Type.Optional(Type.String({ description: 'Name of the download button. Default "Download Excel".' })),
});

export type Sheet = Static<typeof SheetSchema>;
export type SpreadsheetProps = Static<typeof SpreadsheetPropsSchema>;
export type SpreadsheetValue = Static<typeof SpreadsheetValueSchema>;

export const spreadsheetMeta: ComponentMeta = {
  description:
    'An Excel-style worksheet: cell address and value bar, a grid with a pinned first row, sheet tabs and a download button. Reads files of up to 500,000 rows and 3 million cells, and says when it shows only part of one. Read-only unless editing is allowed. A read-only sheet can be sorted by a column, for viewing only: the value and the download keep the file’s order.',
  whenToUse:
    'Showing a spreadsheet or CSV the user should check, or letting them correct tabular data before it is used, e.g. an imported statement. Pass large data as the file (`src`), not as `value`. For a short formatted result, use DataTable.',
  whenNotToUse: 'Not for a short formatted result (DataTable). Not for a result to search and filter (ResultsTable).',
  answer:
    'When editing is allowed, every worksheet with the user\'s edits: `[{ "name", "rows" }]`, rows of cell text starting at A1.',
  llm: true,
};

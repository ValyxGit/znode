import { Type, type Static } from '@sinclair/typebox';
import { fieldProps, hostSupplied, type ComponentMeta } from '@/contract';
import { MAX_VISIBLE_ROWS } from './gridSizes';

export const SheetSchema = Type.Object(
  {
    name: Type.String({ minLength: 1, maxLength: 31, description: 'Worksheet name, shown on its tab.' }),
    rows: Type.Array(Type.Array(Type.String()), {
      description: 'Cell text by row, starting at A1. The first row is pinned, like a header.',
    }),
    selectedRows: Type.Optional(
      Type.Array(
        Type.Object(
          {
            row: Type.Integer({ minimum: 2, description: 'Row number in the file, e.g. 5, whatever the sort.' }),
            cells: Type.Array(Type.String(), { description: 'Cell text of that row, from column A.' }),
          },
          { additionalProperties: false },
        ),
        { description: 'With `allowSelectRows`: the rows the user ticked, in the file’s order. Left out when none.' },
      ),
    ),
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
        'The .xlsx, .xls or .csv file to show when there is no `value`, fetched with the user’s cookies. Filled by the host, e.g. an object URL for an attachment it fetched. A file over 15 MB is not read: the grid says so and keeps the download.',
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
        'Cells can be typed in, pasted into and cleared. Off by default: a read-only preview. Large files that were cut short stay read-only.',
    }),
  ),
  allowSortAndFilter: Type.Optional(
    Type.Boolean({
      description:
        'A button on each cell of the first row that sorts and filters by that column. Default true. It changes only what is shown, never the answer. Off while cells can be edited.',
    }),
  ),
  allowSelectRows: Type.Optional(
    Type.Boolean({
      description:
        'Tick boxes beside the row numbers, to let the user pick records, e.g. the invoices to follow up. With `required`, at least one row must be ticked. Default false.',
    }),
  ),
  allowAsk: Type.Optional(
    Type.Boolean({
      ...hostSupplied,
      description:
        'Selecting cells sends a `select` event, so the host can offer a composer to ask about them. Set by the side panel. Off while cells can be edited.',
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
      maximum: MAX_VISIBLE_ROWS,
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
    'An Excel-style worksheet: cell address and value bar, a grid with a pinned first row, sorting and filtering by column, sheet tabs and a download button. The user can tick rows or edit cells when that is allowed.',
  whenToUse:
    'Showing a spreadsheet or CSV the user should check, or letting them correct tabular data before it is used, e.g. an imported statement. Also for picking rows of a file, with `allowSelectRows`. For a short formatted result, use DataTable.',
  whenNotToUse: 'Not for a short formatted result (DataTable). Not for a result to search and filter (ResultsTable).',
  answer:
    'When editing is allowed, every worksheet with the user\'s edits: `[{ "name", "rows" }]`, rows of cell text starting at A1. With `allowSelectRows`, each worksheet with ticked rows also has `selectedRows`: `[{ "row", "cells" }]`, where `row` is the row number in the file. Rows hidden by a filter are not in it.',
  llm: true,
};

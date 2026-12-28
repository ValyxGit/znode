import { Type, type Static } from '@sinclair/typebox';
import { StatusToneSchema } from '@/components/atoms/StatusBadge';
import { UPLOAD_BASE_PATTERN } from '@/components/atoms/FileDropTarget';
import { hostSupplied } from '@/contract';
import { FILE_SRC_PATTERN } from '@/lib/links';

export const DataTableColumnSchema = Type.Object(
  {
    key: Type.String({ minLength: 1, description: "Key of this column in each row's `cells`." }),
    label: Type.String({ description: 'Column heading.' }),
    kind: Type.Optional(
      Type.Union([Type.Literal('text'), Type.Literal('number'), Type.Literal('badge')], {
        description:
          '"text" (default). "number": right-aligned, tabular figures. "badge": the cell text in a StatusBadge coloured by the cell\'s `tone`.',
      }),
    ),
    align: Type.Optional(
      Type.Union([Type.Literal('start'), Type.Literal('end')], {
        description: 'Text alignment. Default "start", or "end" for numbers.',
      }),
    ),
    emphasis: Type.Optional(
      Type.Boolean({ description: "Show this column's values in the brand colour, e.g. a difference." }),
    ),
  },
  { additionalProperties: false },
);

export const DataTableCellSchema = Type.Union([
  Type.String(),
  Type.Object(
    {
      text: Type.String({ description: 'Main text. A line break ("\\n") starts a new line.' }),
      description: Type.Optional(Type.String({ description: 'Muted line under the text, e.g. an ID.' })),
      tone: Type.Optional(StatusToneSchema),
      href: Type.Optional(
        Type.String({
          pattern: FILE_SRC_PATTERN,
          maxLength: 2048,
          description:
            'Makes the text a link to a file, exactly as given to you: "/aiWorkflow/documents/file?documentRef=<reference, URL-encoded>". Never another link. Clicking it downloads the file, or opens it with `isPreviewable`. Use the file name as `text`, e.g. "seller-ledger.xlsx".',
        }),
      ),
      isPreviewable: Type.Optional(
        Type.Boolean({
          description:
            'With `href`: true opens an .xlsx, .xls or .csv file in a side panel as a spreadsheet, with its download. Any other file still downloads. Default false.',
        }),
      ),
    },
    { additionalProperties: false },
  ),
]);

export const DataTableRowSchema = Type.Object(
  {
    value: Type.String({ minLength: 1, description: 'Identifies the row in answers, e.g. a record ID.' }),
    cells: Type.Record(Type.String(), DataTableCellSchema, {
      description: 'Cell per column `key`. Missing cells are blank.',
    }),
  },
  { additionalProperties: false },
);

/** The API origin for the cells' files: a prop of every component whose table takes DataTableRowSchema. */
export const FileBaseUrlSchema = Type.String({
  ...hostSupplied,
  pattern: UPLOAD_BASE_PATTERN,
  maxLength: 200,
  description:
    "Origin of the API, set by the host and put in front of each cell's `href`. Leave out for the page origin.",
});

/** A table with its heading, as in DataTable. */
export const dataTableProps = {
  label: Type.Optional(Type.String({ description: 'Heading above the table.' })),
  description: Type.Optional(Type.String({ description: 'Muted line under the heading, e.g. the source.' })),
  columns: Type.Array(DataTableColumnSchema, {
    minItems: 1,
    maxItems: 12,
    description: "The columns, in order. Each row's `cells` are keyed by their `key`.",
  }),
  rows: Type.Array(DataTableRowSchema, { description: 'One row per record, in the order shown.' }),
  emptyMessage: Type.Optional(Type.String({ description: 'Shown when there are no rows. Default "No records".' })),
  maxHeight: Type.Optional(
    Type.Integer({
      minimum: 120,
      description:
        'Height in pixels after which the rows scroll under a fixed heading. Default: the heading and 5 rows.',
    }),
  ),
};

export type DataTableColumn = Static<typeof DataTableColumnSchema>;
export type DataTableRow = Static<typeof DataTableRowSchema>;
export type DataTableCell = Static<typeof DataTableCellSchema>;

import { Type, type Static } from '@sinclair/typebox';
import { StatusToneSchema } from '@/components/atoms/StatusBadge';
import { displayProps, type ComponentMeta } from '@/contract';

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

export const DataTablePropsSchema = displayProps({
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
});

export type DataTableProps = Static<typeof DataTablePropsSchema>;
export type DataTableColumn = Static<typeof DataTableColumnSchema>;
export type DataTableRow = Static<typeof DataTableRowSchema>;
export type DataTableCell = Static<typeof DataTableCellSchema>;

export const dataTableMeta: ComponentMeta = {
  description: 'A read-only table of records with a heading, optional muted second lines and status badges.',
  whenToUse:
    'Showing the records behind a result so the user can check them, e.g. the invoices a total was built from. For searching and filtering, use ResultsTable.',
  whenNotToUse:
    'Not when the user needs to search, filter or open rows (ResultsTable). Not for cells the user should edit (Spreadsheet).',
  llm: true,
};

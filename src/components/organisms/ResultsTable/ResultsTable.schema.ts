import { Type, type Static } from '@sinclair/typebox';
import { MetricSchema } from '@/components/atoms/SummaryMetrics';
import { DataTableColumnSchema, DataTableRowSchema, FileBaseUrlSchema } from '@/components/molecules/DataTableBase';
import { fieldProps, hostSupplied, type ComponentMeta } from '@/contract';

export const ResultsTableValueSchema = Type.Object(
  {
    search: Type.String({ description: 'Text in the search box.' }),
    filters: Type.Record(Type.String(), Type.Array(Type.String()), {
      description: 'Applied filters: column key → the values kept.',
    }),
    row: Type.Optional(Type.String({ description: 'The row the user last opened (its `value`).' })),
    action: Type.Optional(Type.Literal('edit', { description: 'The user asked to edit the report.' })),
  },
  { additionalProperties: false },
);

export const ResultsTableFilterSchema = Type.Object(
  {
    column: Type.String({
      minLength: 1,
      description: 'Key of the column to filter. Its distinct values are the choices.',
    }),
    allLabel: Type.Optional(Type.String({ description: 'Select-all row, e.g. "All statuses". Default "All".' })),
    searchPlaceholder: Type.Optional(Type.String({ description: 'e.g. "Search statuses". Default "Search".' })),
  },
  { additionalProperties: false },
);

export const ResultsTablePropsSchema = fieldProps(ResultsTableValueSchema, {
  metrics: Type.Optional(
    Type.Array(MetricSchema, { minItems: 1, maxItems: 4, description: 'Totals above the table.' }),
  ),
  columns: Type.Array(DataTableColumnSchema, {
    minItems: 1,
    maxItems: 12,
    description: "The columns, in order. Each row's `cells` are keyed by their `key`.",
  }),
  rows: Type.Array(DataTableRowSchema, { description: 'One row per record, in the order shown.' }),
  allowSearch: Type.Optional(
    Type.Boolean({ description: 'Search box that narrows the rows as the user types. Default true.' }),
  ),
  searchPlaceholder: Type.Optional(Type.String({ description: 'Default "Search".' })),
  filters: Type.Optional(
    Type.Array(ResultsTableFilterSchema, {
      description: 'Columns with a filter beside their heading. None by default.',
    }),
  ),
  allowOpenRow: Type.Optional(
    Type.Boolean({
      description: 'Clicking a row sends its `value` as `row`, so the host can open the records behind it.',
    }),
  ),
  allowEdit: Type.Optional(Type.Boolean({ description: 'An edit button in the header; sends `action: "edit"`.' })),
  downloadUrl: Type.Optional(
    Type.String({ ...hostSupplied, description: 'Adds a download button. Filled by the host.' }),
  ),
  emptyMessage: Type.Optional(
    Type.String({ description: 'Shown when nothing matches. Default "No matching results".' }),
  ),
  maxHeight: Type.Optional(
    Type.Integer({
      minimum: 120,
      description:
        'Table height in pixels after which rows scroll under a fixed heading. Default: the heading and 5 rows.',
    }),
  ),
  baseUrl: Type.Optional(FileBaseUrlSchema),
});

export type ResultsTableProps = Static<typeof ResultsTablePropsSchema>;
export type ResultsTableValue = Static<typeof ResultsTableValueSchema>;

export const resultsTableMeta: ComponentMeta = {
  description:
    'A report: heading, optional totals, a search box, column filters and a table. Search narrows at once; filters apply on Apply.',
  whenToUse:
    'Showing a structured result the user may want to narrow down or inspect row by row, e.g. a reconciliation by project. For a plain table, use DataTable.',
  whenNotToUse:
    'Not for a few records the user only needs to read (DataTable). Not for cells the user should edit (Spreadsheet).',
  answer:
    '`{ "search", "filters" }` as the user narrows the table; `row` (a row `value`) when they open a row; `action: "edit"` when they ask to change the report. These are requests to act on, not answers to a question.',
  llm: true,
};

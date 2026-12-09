import { Type, type Static } from '@sinclair/typebox';
import { StatusToneSchema } from '@/components/atoms/StatusBadge';
import { MetricSchema } from '@/components/atoms/SummaryMetrics';
import { DataTableColumnSchema, DataTableRowSchema } from '@/components/molecules/DataTable';
import { displayProps, hostSupplied, type ComponentMeta } from '@/contract';

const DetailSchema = Type.Object(
  { label: Type.String({ minLength: 1 }), value: Type.String() },
  { additionalProperties: false },
);

export const EvidenceSectionSchema = Type.Object(
  {
    label: Type.String({ minLength: 1, description: 'Section heading, e.g. "Expected records".' }),
    description: Type.Optional(Type.String({ description: 'Where the records come from, e.g. a file name.' })),
    columns: Type.Array(DataTableColumnSchema, { minItems: 1, maxItems: 12 }),
    rows: Type.Array(DataTableRowSchema),
    emptyMessage: Type.Optional(Type.String()),
  },
  { additionalProperties: false },
);

export const EvidencePanelPropsSchema = displayProps({
  summary: Type.Object(
    {
      label: Type.String({ minLength: 1, description: 'What the evidence is for, e.g. "Project summary".' }),
      description: Type.Optional(Type.String({ description: 'Muted line, e.g. the period.' })),
      status: Type.Optional(
        Type.Object(
          { label: Type.String({ minLength: 1 }), tone: Type.Optional(StatusToneSchema) },
          { additionalProperties: false, description: 'Badge at the top right, e.g. "Below target".' },
        ),
      ),
      details: Type.Optional(Type.Array(DetailSchema, { description: 'Identifiers, e.g. Reference ID PR-001.' })),
      metrics: Type.Optional(Type.Array(MetricSchema, { minItems: 1, maxItems: 4 })),
    },
    { additionalProperties: false },
  ),
  sections: Type.Optional(
    Type.Array(EvidenceSectionSchema, { description: 'Tables of the records behind the result.' }),
  ),
  footnote: Type.Optional(
    Type.String({ description: 'Muted note under the last table, e.g. how records are matched.' }),
  ),
  detailsUrl: Type.Optional(
    Type.String({ ...hostSupplied, description: 'Link to the full records. Filled by the host.' }),
  ),
  detailsLabel: Type.Optional(Type.String({ description: 'Text of the details link. Default "Open details".' })),
});

export type EvidencePanelProps = Static<typeof EvidencePanelPropsSchema>;

export const evidencePanelMeta: ComponentMeta = {
  description: 'The evidence behind one result: a summary with status and figures, then tables of the source records.',
  whenToUse:
    'The user opened a row of a result (e.g. in ResultsTable) and wants to see which records produced it. Shown in a side panel.',
  llm: true,
};

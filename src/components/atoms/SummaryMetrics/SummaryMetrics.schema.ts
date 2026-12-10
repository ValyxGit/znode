import { Type, type Static } from '@sinclair/typebox';
import { displayProps, type ComponentMeta } from '@/contract';

export const MetricSchema = Type.Object(
  {
    label: Type.String({ minLength: 1, description: 'What the number is, e.g. "Expected".' }),
    value: Type.String({ description: 'The figure, already formatted, e.g. "18" or "₹2,40,000".' }),
  },
  { additionalProperties: false },
);

export const SummaryMetricsPropsSchema = displayProps({
  label: Type.Optional(Type.String({ description: 'Accessible name of the group, e.g. "Totals".' })),
  metrics: Type.Array(MetricSchema, { minItems: 1, maxItems: 4, description: 'One to four figures, side by side.' }),
  appearance: Type.Optional(
    Type.Union([Type.Literal('boxed'), Type.Literal('plain')], {
      description:
        '"boxed" (default): a grey panel with large figures. "plain": smaller figures with no panel, for use inside a section.',
    }),
  ),
});

export type SummaryMetricsProps = Static<typeof SummaryMetricsPropsSchema>;
export type Metric = Static<typeof MetricSchema>;

export const summaryMetricsMeta: ComponentMeta = {
  description: 'Up to four headline figures side by side, each with a small label above it.',
  whenToUse: 'Totals above a table or in a summary, e.g. Expected 18 · Received 12 · Difference 6.',
  whenNotToUse: 'Not for more than four figures, or for labels with text values (ActivityDetails).',
  llm: true,
};

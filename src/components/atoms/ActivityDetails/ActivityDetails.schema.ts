import { Type, type Static } from '@sinclair/typebox';
import { displayProps, type ComponentMeta } from '@/contract';

export const ActivityDetailsItemSchema = Type.Object(
  {
    label: Type.String({ minLength: 1, description: 'What the value is, e.g. "Customer".' }),
    value: Type.String({ description: 'Shown as written, e.g. "Acme Traders Pvt Ltd" or "₹4,82,000".' }),
  },
  { additionalProperties: false },
);

export const ActivityDetailsPropsSchema = displayProps({
  label: Type.Optional(Type.String({ description: 'Heading above the list.' })),
  items: Type.Array(ActivityDetailsItemSchema, {
    minItems: 1,
    description: 'The label and value pairs, in the order shown.',
  }),
  appearance: Type.Optional(
    Type.Union([Type.Literal('grid'), Type.Literal('bordered')], {
      description:
        '"grid" (default): muted labels beside their values. "bordered": one row per item in a bordered box, value right-aligned, e.g. the recipients of an email before sending.',
    }),
  ),
});

export type ActivityDetailsProps = Static<typeof ActivityDetailsPropsSchema>;

export const activityDetailsMeta: ComponentMeta = {
  description: 'A two-column list of labels and values.',
  whenToUse:
    'Label and value pairs the user should check before answering, e.g. "Customer: Acme Traders", "Amount: ₹4,82,000". Every item needs both a real label and a value.',
  whenNotToUse:
    'Not for points that are only text, such as findings or reasons (BulletList): never split a sentence into a label and a value. Not for steps in order (StepList). Not for up to four headline figures (SummaryMetrics). Not for many records (DataTable).',
  llm: true,
};

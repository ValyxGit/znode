import { Type, type Static } from '@sinclair/typebox';
import { displayProps, type ComponentMeta } from '@/contract';

export const ActivityDetailsItemSchema = Type.Object(
  { label: Type.String({ minLength: 1 }), value: Type.String() },
  { additionalProperties: false },
);

export const ActivityDetailsPropsSchema = displayProps({
  label: Type.Optional(Type.String({ description: 'Heading above the list.' })),
  items: Type.Array(ActivityDetailsItemSchema, { minItems: 1 }),
});

export type ActivityDetailsProps = Static<typeof ActivityDetailsPropsSchema>;

export const activityDetailsMeta: ComponentMeta = {
  description: 'A two-column list of labels and values.',
  whenToUse:
    'Summarising what the agent is about to do or has found, so the user can check it before answering: amounts, dates, counts, names.',
  llm: true,
};

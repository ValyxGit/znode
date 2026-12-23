import { Type, type Static } from '@sinclair/typebox';
import { displayProps, type ComponentMeta } from '@/contract';

export const StepSchema = Type.Object(
  {
    label: Type.String({ minLength: 1, description: 'What happens in this step.' }),
    description: Type.Optional(Type.String({ description: 'Muted line under the step, e.g. when or how.' })),
  },
  { additionalProperties: false },
);

export const StepListPropsSchema = displayProps({
  label: Type.Optional(Type.String({ description: 'Heading of the list, e.g. "Workflow steps".' })),
  steps: Type.Array(StepSchema, { minItems: 1, maxItems: 30, description: 'The steps, in the order they happen.' }),
  collapsible: Type.Optional(
    Type.Boolean({
      description: 'Show the list in a bordered box the user can fold away under `label`. Opens unfolded.',
    }),
  ),
});

export type Step = Static<typeof StepSchema>;
export type StepListProps = Static<typeof StepListPropsSchema>;

export const stepListMeta: ComponentMeta = {
  description:
    'Numbered steps joined by a line, each with an optional muted description. Can fold away under a heading.',
  whenToUse:
    'Showing what a workflow will do, in order, before the user approves it. For label and value pairs use ActivityDetails.',
  whenNotToUse:
    'Not for label and value pairs (ActivityDetails). Not for points that are not steps, even when numbered (BulletList).',
  llm: true,
};

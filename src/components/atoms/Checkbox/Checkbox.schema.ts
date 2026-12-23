import { Type, type Static } from '@sinclair/typebox';
import { choiceFieldProps, type ComponentMeta } from '@/contract';

/** Whether the box is ticked. */
export const CheckboxValueSchema = Type.Boolean();

export const CheckboxPropsSchema = choiceFieldProps(CheckboxValueSchema, {
  label: Type.String({ description: 'Text beside the box.' }),
});

export type CheckboxProps = Static<typeof CheckboxPropsSchema>;

export const checkboxMeta: ComponentMeta = {
  description: 'One tick box with a label, for a yes/no answer or a confirmation.',
  whenToUse: 'A single consent or yes/no ("Include archived invoices"). With `required`, the box must be ticked.',
  whenNotToUse: 'Not for several yes/no items (CheckboxList).',
  answer: '`true` when ticked, `false` when not.',
  width: 'compact',
  llm: true,
};

import { Type, type Static } from '@sinclair/typebox';
import { OptionSchema, choiceFieldProps, type ComponentMeta } from '@/contract';

/** The chosen option's `value`. */
export const SelectValueSchema = Type.String();

export const SelectPropsSchema = choiceFieldProps(SelectValueSchema, {
  options: Type.Array(OptionSchema, { minItems: 1, description: 'The choices, in the order shown.' }),
  placeholder: Type.Optional(Type.String({ description: 'Shown before a choice is made. Default "Select…".' })),
});

export type SelectProps = Static<typeof SelectPropsSchema>;

export const selectMeta: ComponentMeta = {
  description: 'A drop-down to pick one option.',
  whenToUse:
    'One answer from a list inside a form with other fields. For the main question of a card use SingleSelect; for long lists use SelectCombobox.',
  whenNotToUse: 'Not for the main question of a card (SingleSelect). Not for dozens of options (SelectCombobox).',
  answer: "The chosen option's `value`.",
  width: 'compact',
  llm: true,
};

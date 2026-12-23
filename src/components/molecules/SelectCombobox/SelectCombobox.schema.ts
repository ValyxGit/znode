import { Type, type Static } from '@sinclair/typebox';
import { OptionSchema, choiceFieldProps, type ComponentMeta } from '@/contract';

/** The chosen option's `value`. */
export const SelectComboboxValueSchema = Type.String();

export const SelectComboboxPropsSchema = choiceFieldProps(SelectComboboxValueSchema, {
  options: Type.Array(OptionSchema, { minItems: 1, description: 'The choices, in the order shown.' }),
  placeholder: Type.Optional(Type.String({ description: 'Default "Select…".' })),
  searchPlaceholder: Type.Optional(Type.String({ description: 'Default "Search…".' })),
  emptyMessage: Type.Optional(Type.String({ description: 'Shown when the search matches nothing.' })),
});

export type SelectComboboxProps = Static<typeof SelectComboboxPropsSchema>;

export const selectComboboxMeta: ComponentMeta = {
  description: 'A drop-down with search; the user picks one option.',
  whenToUse:
    'One answer from a long list (dozens of options), e.g. a customer or a ledger. For a short list use Select.',
  whenNotToUse: 'Not for a short list (Select, SingleSelect). Not for several answers (Combobox).',
  answer: "The picked option's `value`.",
  width: 'compact',
  llm: true,
};

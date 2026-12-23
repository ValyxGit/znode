import { Type, type Static } from '@sinclair/typebox';
import { OptionSchema, choiceFieldProps, type ComponentMeta } from '@/contract';

/** The `value`s of the chosen options, in the order they were picked. */
export const ComboboxValueSchema = Type.Array(Type.String());

export const ComboboxPropsSchema = choiceFieldProps(ComboboxValueSchema, {
  options: Type.Array(OptionSchema, { minItems: 1, description: 'The choices, in the order shown.' }),
  placeholder: Type.Optional(Type.String({ description: 'Default "Search and select…".' })),
  searchPlaceholder: Type.Optional(Type.String({ description: 'Default "Search…".' })),
  emptyMessage: Type.Optional(Type.String({ description: 'Shown when the search matches nothing.' })),
});

export type ComboboxProps = Static<typeof ComboboxPropsSchema>;

export const comboboxMeta: ComponentMeta = {
  description: 'A compact drop-down with search; the user picks any number of options, shown as chips.',
  whenToUse:
    'Several answers from a long list (dozens of options) where space is tight. For a short visible list use CheckboxList.',
  whenNotToUse: 'Not for a short list the user should see at once (CheckboxList). Not for one answer (SelectCombobox).',
  answer: 'The `value`s of the picked options.',
  width: 'compact',
  llm: true,
};

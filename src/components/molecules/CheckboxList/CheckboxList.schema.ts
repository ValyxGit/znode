import { Type, type Static } from '@sinclair/typebox';
import { OptionSchema, choiceFieldProps, type ComponentMeta } from '@/contract';

/** The `value`s of the ticked options, in option order. */
export const CheckboxListValueSchema = Type.Array(Type.String());

export const CheckboxListPropsSchema = choiceFieldProps(CheckboxListValueSchema, {
  options: Type.Array(OptionSchema, { minItems: 1, description: 'The choices, in the order shown.' }),
  searchable: Type.Optional(Type.Boolean({ description: 'Show a search box that filters the options by label.' })),
  searchPlaceholder: Type.Optional(Type.String({ description: 'Default "Search…".' })),
  emptyMessage: Type.Optional(Type.String({ description: 'Shown when the search matches nothing.' })),
  allowSelectAll: Type.Optional(Type.Boolean({ description: 'Show a "Select all" row for the visible options.' })),
  selectAllLabel: Type.Optional(Type.String({ description: 'Default "Select all".' })),
});

export type CheckboxListProps = Static<typeof CheckboxListPropsSchema>;

export const checkboxListMeta: ComponentMeta = {
  description: 'A list of checkboxes; the user ticks any number. Optional search and "Select all".',
  whenToUse:
    'Several answers from a known list, e.g. which customers or ledgers to include. For named groups of items as well, use MultiSelect.',
  whenNotToUse:
    'Not for one answer (SingleSelect). Not for a long or grouped list (MultiSelect). Not for dozens of options in a tight space (Combobox).',
  answer: 'The `value`s of the ticked options.',
  llm: true,
};

import { Type, type Static } from '@sinclair/typebox';
import { OptionSchema, choiceFieldProps, type ComponentMeta } from '@/contract';

/** A named set of options, picked in one click from the groups tab. */
export const MultiSelectGroupSchema = Type.Object(
  {
    value: Type.String({ minLength: 1, description: 'Identifies the group, e.g. "north".' }),
    label: Type.String({ description: 'Group name, e.g. "North region".' }),
    description: Type.Optional(Type.String({ description: 'Muted line under the name, e.g. "12 customers".' })),
    members: Type.Array(Type.String({ minLength: 1 }), {
      minItems: 1,
      description: '`value`s of the options in this group.',
    }),
  },
  { additionalProperties: false },
);

/** The ticked options, plus free text when the user typed in "Other". */
export const MultiSelectValueSchema = Type.Object(
  {
    selected: Type.Array(Type.String(), { description: '`value`s of the ticked options, in option order.' }),
    other: Type.Optional(Type.String({ description: 'Free text from the "Other" row; absent when blank.' })),
  },
  { additionalProperties: false },
);

export const MultiSelectPropsSchema = choiceFieldProps(MultiSelectValueSchema, {
  options: Type.Array(OptionSchema, { minItems: 1, description: 'The choices, in the order shown.' }),
  groups: Type.Optional(
    Type.Array(MultiSelectGroupSchema, { description: 'When given, a second tab lists these groups.' }),
  ),
  optionsTabLabel: Type.Optional(Type.String({ description: 'Default "Items".' })),
  groupsTabLabel: Type.Optional(Type.String({ description: 'Default "Groups".' })),
  searchPlaceholder: Type.Optional(Type.String({ description: 'Default "Search…".' })),
  groupSearchPlaceholder: Type.Optional(
    Type.String({ description: 'Search box on the groups tab. Default "Search groups".' }),
  ),
  allowSelectAll: Type.Optional(Type.Boolean({ description: 'Show a "Select all" row. Default true.' })),
  selectAllLabel: Type.Optional(Type.String({ description: 'Default "Select all".' })),
  allowOther: Type.Optional(Type.Boolean({ description: 'Add an "Other" row for free text.' })),
  otherLabel: Type.Optional(Type.String({ description: 'Default "Other".' })),
  otherPlaceholder: Type.Optional(Type.String({ description: 'Placeholder of the "Other" row. Default "Other".' })),
  showCount: Type.Optional(
    Type.Boolean({
      description: 'Show "N selected" under the list. Default true; turn off when the card footer shows it.',
    }),
  ),
});

export type MultiSelectProps = Static<typeof MultiSelectPropsSchema>;
export type MultiSelectValue = Static<typeof MultiSelectValueSchema>;
export type MultiSelectGroup = Static<typeof MultiSelectGroupSchema>;

export const multiSelectMeta: ComponentMeta = {
  description:
    'A searchable checklist with "Select all", optional named groups on a second tab (picking a group ticks its members) and an optional "Other" text row.',
  whenToUse:
    'The question is "which ones?" over a long list, e.g. customers to remind or ledgers to include, especially when they fall into groups such as regions or segments. For a short list use CheckboxList.',
  whenNotToUse: 'Not for a short list without groups (CheckboxList). Not for one answer (SingleSelect).',
  answer:
    '`{ "selected": [the ticked `value`s, in option order], "other"? }`. `other` is the user\'s own text from the "Other" row.',
  llm: true,
};

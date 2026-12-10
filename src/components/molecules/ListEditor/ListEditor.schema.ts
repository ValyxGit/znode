import { Type, type Static } from '@sinclair/typebox';
import { fieldProps, type ComponentMeta } from '@/contract';

/** The items, in order. */
export const ListEditorValueSchema = Type.Array(Type.String(), { maxItems: 50 });

export const ListEditorPropsSchema = fieldProps(ListEditorValueSchema, {
  itemLabel: Type.Optional(
    Type.String({ minLength: 1, description: 'Numbered label of each item. Default "Item" ("Item 1").' }),
  ),
  addLabel: Type.Optional(Type.String({ minLength: 1, description: 'Default "Add item".' })),
  placeholder: Type.Optional(Type.String({ description: 'Text in an empty item.' })),
  minItems: Type.Optional(
    Type.Integer({ minimum: 0, maximum: 50, description: 'Fewest items. Delete is off at this count. Default 0.' }),
  ),
  maxItems: Type.Optional(
    Type.Integer({ minimum: 1, maximum: 50, description: 'Most items. Add is off at this count. Default 20.' }),
  ),
});

export type ListEditorProps = Static<typeof ListEditorPropsSchema>;
export type ListEditorValue = Static<typeof ListEditorValueSchema>;

export const listEditorMeta: ComponentMeta = {
  description:
    'An editable list of short texts: one field per item, each with a delete button, and an add button. Blank and repeated items are reported.',
  whenToUse:
    'The user edits a list you propose, e.g. the categories a report groups differences by. For picking from a fixed list use CheckboxList.',
  whenNotToUse: 'Not for picking from a fixed list (CheckboxList). Not for ordered matching rules (MatchingRules).',
  answer: 'The edited list: its texts, in order.',
  llm: true,
};

import { Type, type Static } from '@sinclair/typebox';
import { displayProps, type ComponentMeta } from '@/contract';

export const StatusToneSchema = Type.Union(
  [
    Type.Literal('neutral'),
    Type.Literal('success'),
    Type.Literal('warning'),
    Type.Literal('danger'),
    Type.Literal('brand'),
  ],
  { description: 'Colour of the badge. Default "neutral" (grey).' },
);

export const StatusBadgePropsSchema = displayProps({
  label: Type.String({ minLength: 1, description: 'Short status text, e.g. "Below target" or "Matched".' }),
  tone: Type.Optional(StatusToneSchema),
});

export type StatusBadgeProps = Static<typeof StatusBadgePropsSchema>;
export type StatusTone = Static<typeof StatusToneSchema>;

export const statusBadgeMeta: ComponentMeta = {
  description: 'A small coloured label for the state of a record or result.',
  whenToUse: 'Showing a status beside a heading or in a table, e.g. "Matched", "Below target", "Failed".',
  whenNotToUse: 'Not for a status inside a table: a DataTable column with `kind: "badge"` shows it.',
  llm: true,
};

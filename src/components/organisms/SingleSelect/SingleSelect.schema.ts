import { Type, type Static } from '@sinclair/typebox';
import { OptionSchema, fieldProps, type ComponentMeta } from '@/contract';
import { cardIconNames } from '@/lib/icons';

/** An option, plus an icon for the `cards` appearance. */
export const SingleSelectOptionSchema = Type.Composite(
  [
    OptionSchema,
    Type.Object({
      icon: Type.Optional(
        Type.Union(
          cardIconNames.map((name) => Type.Literal(name)),
          { description: 'Icon on the left of a card (appearance "cards").' },
        ),
      ),
    }),
  ],
  { additionalProperties: false },
);

/** The chosen option's `value`, or the typed text when the user answers with "Other". */
export const SingleSelectValueSchema = Type.String();

export const SingleSelectPropsSchema = fieldProps(SingleSelectValueSchema, {
  options: Type.Array(SingleSelectOptionSchema, {
    minItems: 1,
    maxItems: 9,
    description: 'Up to 9, one per number key.',
  }),
  appearance: Type.Optional(
    Type.Union([Type.Literal('list'), Type.Literal('cards')], {
      description:
        '"list" (default): numbered rows. "cards": bordered cards with an icon, label and description, e.g. choosing a data source. Cards have no number keys and no "Other" row (allowOther is ignored).',
    }),
  ),
  allowOther: Type.Optional(Type.Boolean({ description: 'Adds a free-text row after the options.' })),
  otherLabel: Type.Optional(Type.String({ description: 'Accessible name of the free-text row. Default "Other".' })),
  otherPlaceholder: Type.Optional(Type.String({ description: 'Placeholder of the free-text row. Default "Other".' })),
  showShortcuts: Type.Optional(
    Type.Boolean({ description: 'Show number keys beside the options and let 1–9 pick them. Default true.' }),
  ),
});

export type SingleSelectProps = Static<typeof SingleSelectPropsSchema>;
export type SingleSelectValue = Static<typeof SingleSelectValueSchema>;

export const singleSelectMeta: ComponentMeta = {
  description: 'A question with a short list of answers; the user picks exactly one, or types their own with "Other".',
  whenToUse:
    'One answer from 2–9 known choices (a period, an account, yes/no with nuance). Use MultiSelect for several answers and DateRange for date periods.',
  llm: true,
};

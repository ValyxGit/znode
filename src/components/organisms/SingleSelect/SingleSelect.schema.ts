import { Type, type Static } from '@sinclair/typebox';
import { OptionSchema, fieldProps, type ComponentMeta } from '@/contract';
import { cardIconNames } from '@/lib/icons';

/** An option, plus an icon for the `cards` appearance and details for the chosen option. */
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
      details: Type.Optional(
        Type.Array(Type.String({ minLength: 1 }), {
          maxItems: 12,
          description: 'Bullet points shown under the options while this one is chosen, e.g. the categories in a list.',
        }),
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
    maxItems: 50,
    description: 'Up to 9 for a plain list (one per number key); up to 50 with `allowSearch`.',
  }),
  appearance: Type.Optional(
    Type.Union([Type.Literal('list'), Type.Literal('cards'), Type.Literal('radio')], {
      description:
        '"list" (default): numbered rows. "cards": bordered cards with an icon, label and description, e.g. choosing a data source. "radio": bordered cards with a radio button, label and description, e.g. a reconciliation option. Cards and radio cards have no number keys and no "Other" row (allowOther is ignored).',
    }),
  ),
  allowSearch: Type.Optional(
    Type.Boolean({
      description:
        'A search box above a list that narrows the options by label, description or value, for long lists such as customers. Turns off number keys.',
    }),
  ),
  searchPlaceholder: Type.Optional(Type.String({ description: 'Placeholder of the search box. Default "Search".' })),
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
    'One answer from known choices (a period, an account, a matching strategy). Up to 9 as a numbered list; a longer list such as customers needs allowSearch. Use MultiSelect for several answers and DateRange for date periods.',
  whenNotToUse:
    'Not for several answers (MultiSelect, CheckboxList). Not for a period (DateRange). Not for a choice beside other fields in the same card (Select, RadioGroup).',
  answer: 'The chosen option\'s `value`, or the user\'s own words when they answer with "Other".',
  llm: true,
};

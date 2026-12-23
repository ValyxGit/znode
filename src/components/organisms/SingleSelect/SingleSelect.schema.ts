import { Type, type Static } from '@sinclair/typebox';
import { OptionSchema, choiceFieldProps, type ComponentMeta } from '@/contract';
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

/** The chosen option's `value`, or the entered value when the user answers with "Other". */
export const SingleSelectValueSchema = Type.String();

export const SingleSelectPropsSchema = choiceFieldProps(SingleSelectValueSchema, {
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
  allowOther: Type.Optional(
    Type.Boolean({
      description:
        'Adds an "Other" option after the options. Picking it shows a field under the list for the user\'s own answer.',
    }),
  ),
  otherLabel: Type.Optional(
    Type.String({
      description:
        'Text of the "Other" option, e.g. "Another date". Set it with `allowOther`, in words that fit the question; it falls back to "Other".',
    }),
  ),
  otherInputType: Type.Optional(
    Type.Union(
      [
        Type.Literal('text'),
        Type.Literal('textarea'),
        Type.Literal('number'),
        Type.Literal('email'),
        Type.Literal('date'),
        Type.Literal('time'),
      ],
      {
        description:
          'The field shown once "Other" is picked. Default "text". Match it to the answer you need: "date" is a date picker (YYYY-MM-DD), "time" a time picker (HH:mm), "number" an amount or a count, "textarea" a longer explanation. For a start and an end date use DateRange.',
      },
    ),
  ),
  otherPlaceholder: Type.Optional(
    Type.String({
      description:
        'Placeholder of that field, e.g. "Type a period". Default "Type your answer". Not used by "date" and "time".',
    }),
  ),
  showShortcuts: Type.Optional(
    Type.Boolean({ description: 'Show number keys beside the options and let 1–9 pick them. Default true.' }),
  ),
});

export type SingleSelectProps = Static<typeof SingleSelectPropsSchema>;
export type SingleSelectValue = Static<typeof SingleSelectValueSchema>;

export const singleSelectMeta: ComponentMeta = {
  description:
    'A question with a short list of answers; the user picks exactly one, or picks "Other" and gives their own.',
  whenToUse:
    'One answer from known choices (a period, an account, a matching strategy). Up to 9 as a numbered list; a longer list such as customers needs allowSearch. Use MultiSelect for several answers and DateRange for date periods.',
  whenNotToUse:
    'Not for several answers (MultiSelect, CheckboxList). Not for a period (DateRange). Not for a choice beside other fields in the same card (Select, RadioGroup).',
  answer:
    'The chosen option\'s `value`, or what the user entered when they pick "Other" (YYYY-MM-DD when `otherInputType` is "date"). "" means they picked "Other" and have not filled it in.',
  llm: true,
};

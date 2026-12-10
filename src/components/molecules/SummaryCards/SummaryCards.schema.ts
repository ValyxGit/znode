import { Type, type Static } from '@sinclair/typebox';
import { fieldProps, type ComponentMeta } from '@/contract';

/** The `value` of the card whose button was pressed last. */
export const SummaryCardsValueSchema = Type.String({ minLength: 1 });

export const SummaryCardSchema = Type.Object(
  {
    value: Type.String({ minLength: 1, description: 'Sent when this card’s button is pressed.' }),
    label: Type.String({ minLength: 1, description: 'The card heading, e.g. the ledger’s owner.' }),
    description: Type.Optional(Type.String({ description: 'Muted text under the heading, e.g. the file name.' })),
    lines: Type.Array(
      Type.Object(
        {
          label: Type.String({ minLength: 1, description: 'e.g. "Rows".' }),
          value: Type.String({ description: 'Shown as written, e.g. "1,817".' }),
        },
        { additionalProperties: false },
      ),
      { minItems: 1, maxItems: 12, description: 'Label and value lines, e.g. Rows, Duration, Opening balance.' },
    ),
    actionLabel: Type.Optional(
      Type.String({
        minLength: 1,
        description: 'A button under the lines, e.g. "Review your ledger". None if left out.',
      }),
    ),
  },
  { additionalProperties: false },
);

export const SummaryCardsPropsSchema = fieldProps(SummaryCardsValueSchema, {
  cards: Type.Array(SummaryCardSchema, {
    minItems: 1,
    maxItems: 4,
    description: 'Shown side by side, two to a row; they stack in a narrow card.',
  }),
});

export type SummaryCard = Static<typeof SummaryCardSchema>;
export type SummaryCardsProps = Static<typeof SummaryCardsPropsSchema>;

export const summaryCardsMeta: ComponentMeta = {
  description:
    'Side-by-side summary cards, each with a heading, label and value lines and an optional button. Pressing a button sends that card’s value.',
  whenToUse:
    'Readings to compare before the user confirms, e.g. the rows, period and balances read from each ledger. Each card can have a button that opens the full reading, even when the card is read-only.',
  whenNotToUse:
    'Not for one list of details (ActivityDetails). Not for a finished reconciliation (ReconciliationSummary).',
  answer:
    "Nothing, unless the user presses a card's button: then that card's `value`. That is a request to see the full reading behind it.",
  llm: true,
};

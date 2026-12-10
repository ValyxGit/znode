import { Type, type Static } from '@sinclair/typebox';
import { fieldProps, type ComponentMeta } from '@/contract';

/** The `value` of the line whose count was pressed last. */
export const BalanceBreakdownValueSchema = Type.String({ minLength: 1 });

export const BalanceLineSchema = Type.Object(
  {
    value: Type.String({ minLength: 1, description: 'Sent when this line’s count is pressed.' }),
    label: Type.String({ minLength: 1, description: 'e.g. "Opening balance" or a document type such as "Invoice".' }),
    count: Type.Optional(
      Type.String({
        minLength: 1,
        description:
          'Link text after the label, e.g. "137 rows". Pressing it sends the line’s value. None if left out.',
      }),
    ),
    amount: Type.String({ description: 'Formatted amount, shown at the end of the line, e.g. "−₹5,27,144.31".' }),
  },
  { additionalProperties: false },
);

export const BalanceBreakdownPropsSchema = fieldProps(BalanceBreakdownValueSchema, {
  label: Type.String({ minLength: 1, description: 'The card heading, e.g. "Your ledger".' }),
  lines: Type.Array(BalanceLineSchema, {
    minItems: 1,
    maxItems: 20,
    description: 'The amount lines from opening to closing, in order, e.g. Opening balance, Invoice, Payment.',
  }),
  totalLabel: Type.Optional(Type.String({ minLength: 1, description: 'The closing line, e.g. "Closing balance".' })),
  total: Type.Optional(Type.String({ description: 'The closing amount. The closing line shows when both are set.' })),
});

export type BalanceLine = Static<typeof BalanceLineSchema>;
export type BalanceBreakdownProps = Static<typeof BalanceBreakdownPropsSchema>;

export const balanceBreakdownMeta: ComponentMeta = {
  description:
    'A card that breaks a balance into amount lines, each with an optional row count, and a closing total. Pressing a count sends that line’s value.',
  whenToUse:
    'How one ledger gets from its opening to its closing balance, line by line. The user can press a row count to see the rows behind a line, even when the card is read-only.',
  whenNotToUse:
    'Not for comparing two ledgers (ReconciliationSummary). Not for plain label and value pairs (ActivityDetails).',
  answer:
    "Nothing, unless the user presses a row count: then that line's `value`. That is a request to see the rows behind it.",
  llm: true,
};

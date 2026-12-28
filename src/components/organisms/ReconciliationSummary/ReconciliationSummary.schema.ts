import { Type, type Static } from '@sinclair/typebox';
import { BalanceLineSchema } from '@/components/molecules/BalanceBreakdown';
import { FileBaseUrlSchema, dataTableProps } from '@/components/molecules/DataTableBase';
import { fieldProps, hostSupplied, type ComponentMeta } from '@/contract';

/** `"<ledger value>:<line value>"` for the line whose rows were opened last, e.g. `"yours:invoice"`. */
export const ReconciliationSummaryValueSchema = Type.String({ pattern: '^[^:]+:.+$' });

export const LedgerBalanceSchema = Type.Object(
  {
    value: Type.String({ minLength: 1, pattern: '^[^:]+$', description: 'Identifies the ledger, e.g. "yours".' }),
    label: Type.String({ minLength: 1, description: 'The card heading, e.g. "Your ledger".' }),
    description: Type.Optional(Type.String({ description: 'Muted line under the heading, e.g. the file name.' })),
    lines: Type.Array(BalanceLineSchema, {
      minItems: 1,
      maxItems: 20,
      description: 'The amount lines from opening to closing, in order, e.g. Opening balance, Invoice, Payment.',
    }),
    totalLabel: Type.Optional(Type.String({ minLength: 1, description: 'e.g. "Closing balance".' })),
    total: Type.Optional(
      Type.String({
        description: 'The closing amount, e.g. "₹1,37,000.00". The closing line shows when both total props are set.',
      }),
    ),
  },
  { additionalProperties: false },
);

export const ReconciliationSummaryPropsSchema = fieldProps(ReconciliationSummaryValueSchema, {
  ledgers: Type.Array(LedgerBalanceSchema, {
    minItems: 1,
    maxItems: 2,
    description: 'One balance card per ledger, side by side.',
  }),
  differences: Type.Optional(
    Type.Object(dataTableProps, {
      additionalProperties: false,
      description: 'The table of differences under the ledgers, e.g. "Balance differences" by category.',
    }),
  ),
  differenceLabel: Type.Optional(Type.String({ minLength: 1, description: 'e.g. "Closing balance difference".' })),
  difference: Type.Optional(
    Type.String({ description: 'The amount in the closing box. The box shows when both difference props are set.' }),
  ),
  downloadUrl: Type.Optional(
    Type.String({
      ...hostSupplied,
      minLength: 1,
      description: 'The full report. A download button shows at the top end when it is set.',
    }),
  ),
  downloadLabel: Type.Optional(Type.String({ description: 'Name of the download button. Default "Download report".' })),
  baseUrl: Type.Optional(FileBaseUrlSchema),
});

export type LedgerBalance = Static<typeof LedgerBalanceSchema>;
export type ReconciliationSummaryProps = Static<typeof ReconciliationSummaryPropsSchema>;

export const reconciliationSummaryMeta: ComponentMeta = {
  description:
    'The result of a ledger reconciliation: a balance card per ledger, a table of differences and the closing difference. Pressing a row count sends "<ledger>:<line>".',
  whenToUse:
    "Showing the result of reconciling two ledgers: each ledger's balance and the differences between them. The user can press a row count to see the rows behind a line.",
  whenNotToUse:
    'Not for one ledger on its own (BalanceBreakdown). Not for the readings checked before a reconciliation runs (SummaryCards).',
  answer:
    'Nothing, unless the user presses a row count: then `"<ledger value>:<line value>"`, e.g. "yours:invoice". That is a request to see the rows behind that line, not an answer to a question.',
  llm: true,
};

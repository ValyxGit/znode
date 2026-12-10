import { CloneType, Type, type Static } from '@sinclair/typebox';
import { BalanceLineSchema } from '@/components/molecules/BalanceBreakdown';
import { DataTablePropsSchema } from '@/components/molecules/DataTable';
import { fieldProps, hostSupplied, type ComponentMeta } from '@/contract';

/** `"<ledger value>:<line value>"` for the line whose rows were opened last, e.g. `"yours:invoice"`. */
export const ReconciliationSummaryValueSchema = Type.String({ pattern: '^[^:]+:.+$' });

export const LedgerBalanceSchema = Type.Object(
  {
    value: Type.String({ minLength: 1, pattern: '^[^:]+$', description: 'Identifies the ledger, e.g. "yours".' }),
    label: Type.String({ minLength: 1, description: 'The card heading, e.g. "Your ledger".' }),
    description: Type.Optional(Type.String()),
    lines: Type.Array(BalanceLineSchema, { minItems: 1, maxItems: 20 }),
    totalLabel: Type.Optional(Type.String({ minLength: 1, description: 'e.g. "Closing balance".' })),
    total: Type.Optional(Type.String()),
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
    CloneType(DataTablePropsSchema, {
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
});

export type LedgerBalance = Static<typeof LedgerBalanceSchema>;
export type ReconciliationSummaryProps = Static<typeof ReconciliationSummaryPropsSchema>;

export const reconciliationSummaryMeta: ComponentMeta = {
  description:
    'The result of a ledger reconciliation: a balance card per ledger, a table of differences and the closing difference. Pressing a row count sends "<ledger>:<line>".',
  whenToUse:
    'Showing how two ledgers differ once they are reconciled, so the user can open the rows behind any line. For one balance on its own use BalanceBreakdown.',
  llm: true,
};

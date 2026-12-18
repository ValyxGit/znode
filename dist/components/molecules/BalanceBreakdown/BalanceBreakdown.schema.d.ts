import { type Static } from '@sinclair/typebox';
import { type ComponentMeta } from '@/contract';
/** The `value` of the line whose count was pressed last. */
export declare const BalanceBreakdownValueSchema: import("@sinclair/typebox").TString;
export declare const BalanceLineSchema: import("@sinclair/typebox").TObject<{
    value: import("@sinclair/typebox").TString;
    label: import("@sinclair/typebox").TString;
    count: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    amount: import("@sinclair/typebox").TString;
}>;
export declare const BalanceBreakdownPropsSchema: import("@sinclair/typebox").TObject<{
    fieldName: import("@sinclair/typebox").TString;
    label: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    required: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    disabled: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    readOnly: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    value: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
} & {
    label: import("@sinclair/typebox").TString;
    lines: import("@sinclair/typebox").TArray<import("@sinclair/typebox").TObject<{
        value: import("@sinclair/typebox").TString;
        label: import("@sinclair/typebox").TString;
        count: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
        amount: import("@sinclair/typebox").TString;
    }>>;
    totalLabel: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    total: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
}>;
export type BalanceLine = Static<typeof BalanceLineSchema>;
export type BalanceBreakdownProps = Static<typeof BalanceBreakdownPropsSchema>;
export declare const balanceBreakdownMeta: ComponentMeta;
//# sourceMappingURL=BalanceBreakdown.schema.d.ts.map
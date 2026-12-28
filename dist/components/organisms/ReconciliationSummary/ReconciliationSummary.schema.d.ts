import { type Static } from '@sinclair/typebox';
import { type ComponentMeta } from '@/contract';
/** `"<ledger value>:<line value>"` for the line whose rows were opened last, e.g. `"yours:invoice"`. */
export declare const ReconciliationSummaryValueSchema: import("@sinclair/typebox").TString;
export declare const LedgerBalanceSchema: import("@sinclair/typebox").TObject<{
    value: import("@sinclair/typebox").TString;
    label: import("@sinclair/typebox").TString;
    description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    lines: import("@sinclair/typebox").TArray<import("@sinclair/typebox").TObject<{
        value: import("@sinclair/typebox").TString;
        label: import("@sinclair/typebox").TString;
        count: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
        amount: import("@sinclair/typebox").TString;
    }>>;
    totalLabel: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    total: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
}>;
export declare const ReconciliationSummaryPropsSchema: import("@sinclair/typebox").TObject<{
    fieldName: import("@sinclair/typebox").TString;
    label: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    required: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    disabled: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    readOnly: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    value: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
} & {
    ledgers: import("@sinclair/typebox").TArray<import("@sinclair/typebox").TObject<{
        value: import("@sinclair/typebox").TString;
        label: import("@sinclair/typebox").TString;
        description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
        lines: import("@sinclair/typebox").TArray<import("@sinclair/typebox").TObject<{
            value: import("@sinclair/typebox").TString;
            label: import("@sinclair/typebox").TString;
            count: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
            amount: import("@sinclair/typebox").TString;
        }>>;
        totalLabel: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
        total: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    }>>;
    differences: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TObject<{
        label: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
        description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
        columns: import("@sinclair/typebox").TArray<import("@sinclair/typebox").TObject<{
            key: import("@sinclair/typebox").TString;
            label: import("@sinclair/typebox").TString;
            kind: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TLiteral<"text">, import("@sinclair/typebox").TLiteral<"number">, import("@sinclair/typebox").TLiteral<"badge">]>>;
            align: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TLiteral<"start">, import("@sinclair/typebox").TLiteral<"end">]>>;
            emphasis: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
        }>>;
        rows: import("@sinclair/typebox").TArray<import("@sinclair/typebox").TObject<{
            value: import("@sinclair/typebox").TString;
            cells: import("@sinclair/typebox").TRecord<import("@sinclair/typebox").TString, import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TString, import("@sinclair/typebox").TObject<{
                text: import("@sinclair/typebox").TString;
                description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
                tone: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TLiteral<"neutral">, import("@sinclair/typebox").TLiteral<"success">, import("@sinclair/typebox").TLiteral<"warning">, import("@sinclair/typebox").TLiteral<"danger">, import("@sinclair/typebox").TLiteral<"brand">]>>;
                href: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
                isPreviewable: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
            }>]>>;
        }>>;
        emptyMessage: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
        maxHeight: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    }>>;
    differenceLabel: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    difference: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    downloadUrl: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    downloadLabel: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    baseUrl: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
}>;
export type LedgerBalance = Static<typeof LedgerBalanceSchema>;
export type ReconciliationSummaryProps = Static<typeof ReconciliationSummaryPropsSchema>;
export declare const reconciliationSummaryMeta: ComponentMeta;
//# sourceMappingURL=ReconciliationSummary.schema.d.ts.map
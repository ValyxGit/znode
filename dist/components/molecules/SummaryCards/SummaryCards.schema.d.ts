import { type Static } from '@sinclair/typebox';
import { type ComponentMeta } from '@/contract';
/** The `value` of the card whose button was pressed last. */
export declare const SummaryCardsValueSchema: import("@sinclair/typebox").TString;
export declare const SummaryCardSchema: import("@sinclair/typebox").TObject<{
    value: import("@sinclair/typebox").TString;
    label: import("@sinclair/typebox").TString;
    description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    lines: import("@sinclair/typebox").TArray<import("@sinclair/typebox").TObject<{
        label: import("@sinclair/typebox").TString;
        value: import("@sinclair/typebox").TString;
    }>>;
    actionLabel: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
}>;
export declare const SummaryCardsPropsSchema: import("@sinclair/typebox").TObject<{
    fieldName: import("@sinclair/typebox").TString;
    label: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    required: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    disabled: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    readOnly: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    value: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
} & {
    cards: import("@sinclair/typebox").TArray<import("@sinclair/typebox").TObject<{
        value: import("@sinclair/typebox").TString;
        label: import("@sinclair/typebox").TString;
        description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
        lines: import("@sinclair/typebox").TArray<import("@sinclair/typebox").TObject<{
            label: import("@sinclair/typebox").TString;
            value: import("@sinclair/typebox").TString;
        }>>;
        actionLabel: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    }>>;
}>;
export type SummaryCard = Static<typeof SummaryCardSchema>;
export type SummaryCardsProps = Static<typeof SummaryCardsPropsSchema>;
export declare const summaryCardsMeta: ComponentMeta;
//# sourceMappingURL=SummaryCards.schema.d.ts.map
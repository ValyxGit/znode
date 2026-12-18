/**
 * Figma "Ledger reconciliation / Summary" (17336:11567): a 12px-radius card with a neutral-50 header, 13/18 lines
 * 6px apart (a muted 12/16 count 4px after the label, the amount at the end), and a medium closing line under a divider.
 * The count is plain text for now: no host opens the rows behind a line yet. Hovering it shows the line's `value`.
 */
export declare const BalanceBreakdown: import("@/contract").ChatComponent<import("@sinclair/typebox").TObject<{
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
}>, import("@sinclair/typebox").TString>;
//# sourceMappingURL=BalanceBreakdown.d.ts.map
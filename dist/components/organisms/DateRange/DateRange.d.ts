/** Pick a period: one of the presets, a custom start and end date, or a period described in words. */
export declare const DateRange: import("@/contract").ChatComponent<import("@sinclair/typebox").TObject<{
    fieldName: import("@sinclair/typebox").TString;
    label: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    required: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    disabled: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    readOnly: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    value: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TObject<{
        start: import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TString, import("@sinclair/typebox").TLiteral<"">]>;
        end: import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TString, import("@sinclair/typebox").TLiteral<"">]>;
        option: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
        other: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    }>>;
} & {
    options: import("@sinclair/typebox").TArray<import("@sinclair/typebox").TObject<{
        value: import("@sinclair/typebox").TString;
        label: import("@sinclair/typebox").TString;
        start: import("@sinclair/typebox").TString;
        end: import("@sinclair/typebox").TString;
        description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
        disabled: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    }>>;
    allowCustomRange: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    customLabel: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    startLabel: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    endLabel: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    allowOther: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    otherLabel: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    otherPlaceholder: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    min: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    max: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    showShortcuts: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
}>, import("@sinclair/typebox").TObject<{
    start: import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TString, import("@sinclair/typebox").TLiteral<"">]>;
    end: import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TString, import("@sinclair/typebox").TLiteral<"">]>;
    option: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    other: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
}>>;
//# sourceMappingURL=DateRange.d.ts.map
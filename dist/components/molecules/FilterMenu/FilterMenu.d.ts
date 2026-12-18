/** Pick values in a popover and Apply them. Checking a box only stages it; Apply emits a commit. Never submits. */
export declare const FilterMenu: import("@/contract").ChatComponent<import("@sinclair/typebox").TObject<{
    fieldName: import("@sinclair/typebox").TString;
    label: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    required: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    disabled: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    readOnly: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    value: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TArray<import("@sinclair/typebox").TString>>;
} & {
    label: import("@sinclair/typebox").TString;
    options: import("@sinclair/typebox").TArray<import("@sinclair/typebox").TObject<{
        value: import("@sinclair/typebox").TString;
        label: import("@sinclair/typebox").TString;
        description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
        meta: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
        disabled: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    }>>;
    trigger: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TLiteral<"button">, import("@sinclair/typebox").TLiteral<"icon">]>>;
    allLabel: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    searchPlaceholder: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    allowSearch: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    applyLabel: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
}>, import("@sinclair/typebox").TArray<import("@sinclair/typebox").TString>>;
//# sourceMappingURL=FilterMenu.d.ts.map
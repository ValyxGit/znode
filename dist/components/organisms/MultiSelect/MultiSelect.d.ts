/** Pick any number of options from a long list, directly or by group, with an optional free-text "Other". */
export declare const MultiSelect: import("@/contract").ChatComponent<import("@sinclair/typebox").TObject<{
    fieldName: import("@sinclair/typebox").TString;
    label: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    required: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    disabled: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    readOnly: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    value: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TObject<{
        selected: import("@sinclair/typebox").TArray<import("@sinclair/typebox").TString>;
        other: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    }>>;
} & {
    options: import("@sinclair/typebox").TArray<import("@sinclair/typebox").TObject<{
        value: import("@sinclair/typebox").TString;
        label: import("@sinclair/typebox").TString;
        description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
        meta: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
        disabled: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    }>>;
    groups: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TArray<import("@sinclair/typebox").TObject<{
        value: import("@sinclair/typebox").TString;
        label: import("@sinclair/typebox").TString;
        description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
        members: import("@sinclair/typebox").TArray<import("@sinclair/typebox").TString>;
    }>>>;
    optionsTabLabel: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    groupsTabLabel: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    searchPlaceholder: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    groupSearchPlaceholder: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    allowSelectAll: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    selectAllLabel: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    allowOther: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    otherLabel: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    otherPlaceholder: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    showCount: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
}>, import("@sinclair/typebox").TObject<{
    selected: import("@sinclair/typebox").TArray<import("@sinclair/typebox").TString>;
    other: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
}>>;
//# sourceMappingURL=MultiSelect.d.ts.map
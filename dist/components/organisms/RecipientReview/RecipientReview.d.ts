/** Confirm the recipients of an action: tick, search and filter by status. Never sends. */
export declare const RecipientReview: import("@/contract").ChatComponent<import("@sinclair/typebox").TObject<{
    fieldName: import("@sinclair/typebox").TString;
    label: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    required: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    disabled: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    readOnly: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    value: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TArray<import("@sinclair/typebox").TString>>;
} & {
    options: import("@sinclair/typebox").TArray<import("@sinclair/typebox").TObject<{
        value: import("@sinclair/typebox").TString;
        label: import("@sinclair/typebox").TString;
        email: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
        group: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
        status: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    }>>;
    allowSearch: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    searchPlaceholder: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    allStatusesLabel: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    countLabel: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    columnLabels: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TObject<{
        recipient: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
        group: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
        status: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    }>>;
}>, import("@sinclair/typebox").TArray<import("@sinclair/typebox").TString>>;
//# sourceMappingURL=RecipientReview.d.ts.map
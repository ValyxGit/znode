/**
 * Figma "Matching rules" (17336:11345 editable, 17336:11401 confirmed): 12px-radius rule cards 12px apart, each with
 * a neutral-50 header (grip, checkbox, "Rule N", delete), a divider, then the two pickers 16px apart and a coverage line.
 */
export declare const MatchingRules: import("@/contract").ChatComponent<import("@sinclair/typebox").TObject<{
    fieldName: import("@sinclair/typebox").TString;
    label: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    required: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    disabled: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    readOnly: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    value: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TArray<import("@sinclair/typebox").TObject<{
        value: import("@sinclair/typebox").TString;
        enabled: import("@sinclair/typebox").TBoolean;
        left: import("@sinclair/typebox").TString;
        right: import("@sinclair/typebox").TString;
    }>>>;
} & {
    leftLabel: import("@sinclair/typebox").TString;
    rightLabel: import("@sinclair/typebox").TString;
    leftOptions: import("@sinclair/typebox").TArray<import("@sinclair/typebox").TObject<{
        value: import("@sinclair/typebox").TString;
        label: import("@sinclair/typebox").TString;
        description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
        meta: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
        disabled: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    }>>;
    rightOptions: import("@sinclair/typebox").TArray<import("@sinclair/typebox").TObject<{
        value: import("@sinclair/typebox").TString;
        label: import("@sinclair/typebox").TString;
        description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
        meta: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
        disabled: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    }>>;
    placeholder: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    ruleLabel: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    addLabel: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    maxItems: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    activeLabel: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    inactiveLabel: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    coverage: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TRecord<import("@sinclair/typebox").TString, import("@sinclair/typebox").TString>>;
    summary: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
}>, import("@sinclair/typebox").TArray<import("@sinclair/typebox").TObject<{
    value: import("@sinclair/typebox").TString;
    enabled: import("@sinclair/typebox").TBoolean;
    left: import("@sinclair/typebox").TString;
    right: import("@sinclair/typebox").TString;
}>>>;
//# sourceMappingURL=MatchingRules.d.ts.map
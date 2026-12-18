import { type Static } from '@sinclair/typebox';
import { type ComponentMeta } from '@/contract';
export declare const MatchingRuleSchema: import("@sinclair/typebox").TObject<{
    value: import("@sinclair/typebox").TString;
    enabled: import("@sinclair/typebox").TBoolean;
    left: import("@sinclair/typebox").TString;
    right: import("@sinclair/typebox").TString;
}>;
/** Every rule, in the order they are tried. */
export declare const MatchingRulesValueSchema: import("@sinclair/typebox").TArray<import("@sinclair/typebox").TObject<{
    value: import("@sinclair/typebox").TString;
    enabled: import("@sinclair/typebox").TBoolean;
    left: import("@sinclair/typebox").TString;
    right: import("@sinclair/typebox").TString;
}>>;
export declare const MatchingRulesPropsSchema: import("@sinclair/typebox").TObject<{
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
}>;
export type MatchingRule = Static<typeof MatchingRuleSchema>;
export type MatchingRulesValue = Static<typeof MatchingRulesValueSchema>;
export type MatchingRulesProps = Static<typeof MatchingRulesPropsSchema>;
export declare const matchingRulesMeta: ComponentMeta;
//# sourceMappingURL=MatchingRules.schema.d.ts.map
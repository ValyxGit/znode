import { type Static } from '@sinclair/typebox';
import { type ComponentMeta } from '@/contract';
/** A named set of options, picked in one click from the groups tab. */
export declare const MultiSelectGroupSchema: import("@sinclair/typebox").TObject<{
    value: import("@sinclair/typebox").TString;
    label: import("@sinclair/typebox").TString;
    description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    members: import("@sinclair/typebox").TArray<import("@sinclair/typebox").TString>;
}>;
/** The ticked options, plus free text when the user typed in "Other". */
export declare const MultiSelectValueSchema: import("@sinclair/typebox").TObject<{
    selected: import("@sinclair/typebox").TArray<import("@sinclair/typebox").TString>;
    other: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
}>;
export declare const MultiSelectPropsSchema: import("@sinclair/typebox").TObject<{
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
}>;
export type MultiSelectProps = Static<typeof MultiSelectPropsSchema>;
export type MultiSelectValue = Static<typeof MultiSelectValueSchema>;
export type MultiSelectGroup = Static<typeof MultiSelectGroupSchema>;
export declare const multiSelectMeta: ComponentMeta;
//# sourceMappingURL=MultiSelect.schema.d.ts.map
import { type Static } from '@sinclair/typebox';
import { type ComponentMeta } from '@/contract';
/** An option, plus an icon for the `cards` appearance and details for the chosen option. */
export declare const SingleSelectOptionSchema: import("@sinclair/typebox").TObject<{
    description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    details: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TArray<import("@sinclair/typebox").TString>>;
    disabled: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    icon: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<import("@sinclair/typebox").TLiteral<"alert" | "calculator" | "calendar" | "check" | "file" | "lock" | "mail" | "search" | "task" | "upload" | "workflow">[]>>;
    label: import("@sinclair/typebox").TString;
    meta: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    value: import("@sinclair/typebox").TString;
}>;
/** The chosen option's `value`, or the entered value when the user answers with "Other". */
export declare const SingleSelectValueSchema: import("@sinclair/typebox").TString;
export declare const SingleSelectPropsSchema: import("@sinclair/typebox").TObject<{
    fieldName: import("@sinclair/typebox").TString;
    label: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    required: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    disabled: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    readOnly: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    value: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
} & {
    options: import("@sinclair/typebox").TArray<import("@sinclair/typebox").TObject<{
        description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
        details: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TArray<import("@sinclair/typebox").TString>>;
        disabled: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
        icon: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<import("@sinclair/typebox").TLiteral<"alert" | "calculator" | "calendar" | "check" | "file" | "lock" | "mail" | "search" | "task" | "upload" | "workflow">[]>>;
        label: import("@sinclair/typebox").TString;
        meta: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
        value: import("@sinclair/typebox").TString;
    }>>;
    appearance: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TLiteral<"list">, import("@sinclair/typebox").TLiteral<"cards">, import("@sinclair/typebox").TLiteral<"radio">]>>;
    allowSearch: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    searchPlaceholder: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    allowOther: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    otherLabel: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    otherInputType: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TLiteral<"text">, import("@sinclair/typebox").TLiteral<"textarea">, import("@sinclair/typebox").TLiteral<"number">, import("@sinclair/typebox").TLiteral<"email">, import("@sinclair/typebox").TLiteral<"date">, import("@sinclair/typebox").TLiteral<"time">]>>;
    otherPlaceholder: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    showShortcuts: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
}>;
export type SingleSelectProps = Static<typeof SingleSelectPropsSchema>;
export type SingleSelectValue = Static<typeof SingleSelectValueSchema>;
export declare const singleSelectMeta: ComponentMeta;
//# sourceMappingURL=SingleSelect.schema.d.ts.map
import { type Static } from '@sinclair/typebox';
import { type ComponentMeta } from '@/contract';
/** The `value`s of the ticked options, in option order. */
export declare const CheckboxListValueSchema: import("@sinclair/typebox").TArray<import("@sinclair/typebox").TString>;
export declare const CheckboxListPropsSchema: import("@sinclair/typebox").TObject<{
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
        description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
        meta: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
        disabled: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    }>>;
    searchable: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    searchPlaceholder: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    emptyMessage: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    allowSelectAll: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    selectAllLabel: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
}>;
export type CheckboxListProps = Static<typeof CheckboxListPropsSchema>;
export declare const checkboxListMeta: ComponentMeta;
//# sourceMappingURL=CheckboxList.schema.d.ts.map
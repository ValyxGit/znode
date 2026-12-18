import { type Static } from '@sinclair/typebox';
import { type ComponentMeta } from '@/contract';
/** Whether the box is ticked. */
export declare const CheckboxValueSchema: import("@sinclair/typebox").TBoolean;
export declare const CheckboxPropsSchema: import("@sinclair/typebox").TObject<{
    fieldName: import("@sinclair/typebox").TString;
    label: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    required: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    disabled: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    readOnly: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    value: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
} & {
    label: import("@sinclair/typebox").TString;
}>;
export type CheckboxProps = Static<typeof CheckboxPropsSchema>;
export declare const checkboxMeta: ComponentMeta;
//# sourceMappingURL=Checkbox.schema.d.ts.map
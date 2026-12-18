import { type Static } from '@sinclair/typebox';
import { type ComponentMeta } from '@/contract';
/** YYYY-MM-DD, or "" while no date is chosen. */
export declare const DateFieldValueSchema: import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TString, import("@sinclair/typebox").TLiteral<"">]>;
export declare const DateFieldPropsSchema: import("@sinclair/typebox").TObject<{
    fieldName: import("@sinclair/typebox").TString;
    label: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    required: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    disabled: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    readOnly: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    value: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TString, import("@sinclair/typebox").TLiteral<"">]>>;
} & {
    min: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    max: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
}>;
export type DateFieldProps = Static<typeof DateFieldPropsSchema>;
export declare const dateFieldMeta: ComponentMeta;
//# sourceMappingURL=DateField.schema.d.ts.map
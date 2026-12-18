import { type Static } from '@sinclair/typebox';
import { type ComponentMeta } from '@/contract';
/** Both dates as YYYY-MM-DD; "" while a date is not chosen. */
export declare const DateRangeFieldsValueSchema: import("@sinclair/typebox").TObject<{
    start: import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TString, import("@sinclair/typebox").TLiteral<"">]>;
    end: import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TString, import("@sinclair/typebox").TLiteral<"">]>;
}>;
export declare const DateRangeFieldsPropsSchema: import("@sinclair/typebox").TObject<{
    fieldName: import("@sinclair/typebox").TString;
    label: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    required: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    disabled: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    readOnly: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    value: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TObject<{
        start: import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TString, import("@sinclair/typebox").TLiteral<"">]>;
        end: import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TString, import("@sinclair/typebox").TLiteral<"">]>;
    }>>;
} & {
    startLabel: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    endLabel: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    min: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    max: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
}>;
export type DateRangeFieldsProps = Static<typeof DateRangeFieldsPropsSchema>;
export type DateRangeFieldsValue = Static<typeof DateRangeFieldsValueSchema>;
export declare const dateRangeFieldsMeta: ComponentMeta;
//# sourceMappingURL=DateRangeFields.schema.d.ts.map
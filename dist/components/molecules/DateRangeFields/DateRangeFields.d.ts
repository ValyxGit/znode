import { type ValueIssue } from '@/contract';
import { type DateRangeFieldsValue } from './DateRangeFields.schema';
export declare function dateRangeIssues({ start, end }: DateRangeFieldsValue, { min, max }: {
    min?: string;
    max?: string;
}): ValueIssue[];
export declare const DateRangeFields: import("@/contract").ChatComponent<import("@sinclair/typebox").TObject<{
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
}>, import("@sinclair/typebox").TObject<{
    start: import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TString, import("@sinclair/typebox").TLiteral<"">]>;
    end: import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TString, import("@sinclair/typebox").TLiteral<"">]>;
}>>;
//# sourceMappingURL=DateRangeFields.d.ts.map
import { type Static } from '@sinclair/typebox';
import { type ComponentMeta } from '@/contract';
export declare const InputValueSchema: import("@sinclair/typebox").TString;
export declare const InputPropsSchema: import("@sinclair/typebox").TObject<{
    fieldName: import("@sinclair/typebox").TString;
    label: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    required: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    disabled: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    readOnly: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    value: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
} & {
    inputType: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TLiteral<"text">, import("@sinclair/typebox").TLiteral<"email">, import("@sinclair/typebox").TLiteral<"number">, import("@sinclair/typebox").TLiteral<"tel">, import("@sinclair/typebox").TLiteral<"url">, import("@sinclair/typebox").TLiteral<"time">]>>;
    placeholder: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    maxLength: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
}>;
export type InputProps = Static<typeof InputPropsSchema>;
export declare const inputMeta: ComponentMeta;
//# sourceMappingURL=Input.schema.d.ts.map
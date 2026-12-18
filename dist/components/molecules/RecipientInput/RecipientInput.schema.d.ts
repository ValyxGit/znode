import { type Static } from '@sinclair/typebox';
import { type ComponentMeta } from '@/contract';
/** An email address, or the `value` of one of `roles` (no "@" or spaces). */
export declare const RecipientSchema: import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TString, import("@sinclair/typebox").TString]>;
export declare const RecipientInputValueSchema: import("@sinclair/typebox").TArray<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TString, import("@sinclair/typebox").TString]>>;
export declare const RecipientInputPropsSchema: import("@sinclair/typebox").TObject<{
    fieldName: import("@sinclair/typebox").TString;
    label: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    required: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    disabled: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    readOnly: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    value: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TArray<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TString, import("@sinclair/typebox").TString]>>>;
} & {
    placeholder: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    options: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TArray<import("@sinclair/typebox").TObject<{
        value: import("@sinclair/typebox").TString;
        label: import("@sinclair/typebox").TString;
        description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
        meta: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
        disabled: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    }>>>;
    roles: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TArray<import("@sinclair/typebox").TObject<{
        value: import("@sinclair/typebox").TString;
        label: import("@sinclair/typebox").TString;
        description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
        meta: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
        disabled: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    }>>>;
    maxItems: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    appearance: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TLiteral<"boxed">, import("@sinclair/typebox").TLiteral<"row">]>>;
}>;
export type RecipientInputProps = Static<typeof RecipientInputPropsSchema>;
export type RecipientInputValue = Static<typeof RecipientInputValueSchema>;
export declare const recipientInputMeta: ComponentMeta;
//# sourceMappingURL=RecipientInput.schema.d.ts.map
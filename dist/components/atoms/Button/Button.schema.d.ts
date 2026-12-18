import { type Static } from '@sinclair/typebox';
import { type ComponentMeta } from '@/contract';
/** Sent when the button is pressed. Defaults to the label. */
export declare const ButtonValueSchema: import("@sinclair/typebox").TString;
export declare const ButtonPropsSchema: import("@sinclair/typebox").TObject<{
    fieldName: import("@sinclair/typebox").TString;
    label: import("@sinclair/typebox").TString;
    disabled: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    value: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
} & {
    variant: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TLiteral<"primary">, import("@sinclair/typebox").TLiteral<"secondary">, import("@sinclair/typebox").TLiteral<"ghost">, import("@sinclair/typebox").TLiteral<"destructive">, import("@sinclair/typebox").TLiteral<"link">]>>;
    size: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TLiteral<"sm">, import("@sinclair/typebox").TLiteral<"default">, import("@sinclair/typebox").TLiteral<"lg">]>>;
}>;
export type ButtonProps = Static<typeof ButtonPropsSchema>;
export declare const buttonMeta: ComponentMeta;
//# sourceMappingURL=Button.schema.d.ts.map
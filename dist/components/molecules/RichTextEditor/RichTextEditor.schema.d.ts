import { type Static } from '@sinclair/typebox';
import { type ComponentMeta } from '@/contract';
export declare const RichTextEditorValueSchema: import("@sinclair/typebox").TString;
/** A placeholder the host fills per recipient, e.g. `{{project}}`. */
export declare const VariableSchema: import("@sinclair/typebox").TObject<{
    value: import("@sinclair/typebox").TString;
    label: import("@sinclair/typebox").TString;
}>;
export declare const RichTextEditorPropsSchema: import("@sinclair/typebox").TObject<{
    fieldName: import("@sinclair/typebox").TString;
    label: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    required: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    disabled: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    readOnly: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    value: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
} & {
    placeholder: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    variables: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TArray<import("@sinclair/typebox").TObject<{
        value: import("@sinclair/typebox").TString;
        label: import("@sinclair/typebox").TString;
    }>>>;
    appearance: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TLiteral<"boxed">, import("@sinclair/typebox").TLiteral<"plain">]>>;
    revision: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TObject<{
        id: import("@sinclair/typebox").TString;
        value: import("@sinclair/typebox").TString;
    }>>;
}>;
export type RichTextEditorProps = Static<typeof RichTextEditorPropsSchema>;
export type Variable = Static<typeof VariableSchema>;
export declare const richTextEditorMeta: ComponentMeta;
//# sourceMappingURL=RichTextEditor.schema.d.ts.map
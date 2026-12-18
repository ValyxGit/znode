/**
 * A Tiptap editor with the Figma "Email builder" toolbar (B, I, U | lists | link) and, with `variables`,
 * a "/" menu that inserts {{variable}} chips. The value is the HTML, with variables written `{{name}}`;
 * Tiptap's schema drops any other markup, so the value never carries scripts or styles. Never submits.
 */
export declare const RichTextEditor: import("@/contract").ChatComponent<import("@sinclair/typebox").TObject<{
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
}>, import("@sinclair/typebox").TString>;
//# sourceMappingURL=RichTextEditor.d.ts.map
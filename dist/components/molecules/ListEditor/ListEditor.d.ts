/**
 * Design repo "Edit difference categories": a 14/20 label above a 36px field per item, a 36px delete button at the
 * end of each, 12px between items, and an add button under them. Typing sends `input`; leaving a field, adding and
 * deleting send `commit`.
 */
export declare const ListEditor: import("@/contract").ChatComponent<import("@sinclair/typebox").TObject<{
    fieldName: import("@sinclair/typebox").TString;
    label: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    required: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    disabled: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    readOnly: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    value: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TArray<import("@sinclair/typebox").TString>>;
} & {
    itemLabel: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    addLabel: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    placeholder: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    minItems: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    maxItems: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
}>, import("@sinclair/typebox").TArray<import("@sinclair/typebox").TString>>;
//# sourceMappingURL=ListEditor.d.ts.map
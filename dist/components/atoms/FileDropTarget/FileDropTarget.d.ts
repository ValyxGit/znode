/**
 * A drop area on its own: drop files or click to browse. Accepted files are sent up as data with trigger
 * `commit`; the muted line then names them. Files outside `accept` or `maxSize` are left out with a message.
 * With `upload`, each file is sent to that endpoint first and its value gains the returned `id`.
 * Never submits.
 */
export declare const FileDropTarget: import("@/contract").ChatComponent<import("@sinclair/typebox").TObject<{
    fieldName: import("@sinclair/typebox").TString;
    label: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    required: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    disabled: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    readOnly: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    value: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TArray<import("@sinclair/typebox").TObject<{
        name: import("@sinclair/typebox").TString;
        size: import("@sinclair/typebox").TInteger;
        type: import("@sinclair/typebox").TString;
        id: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
        file: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TAny>;
    }>>>;
} & {
    accept: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    allowMultiple: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    maxSize: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    upload: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TObject<{
        href: import("@sinclair/typebox").TString;
        method: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TLiteral<"POST">, import("@sinclair/typebox").TLiteral<"PUT">]>>;
        baseUrl: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
        headers: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TRecord<import("@sinclair/typebox").TString, import("@sinclair/typebox").TString>>;
    }>>;
}>, import("@sinclair/typebox").TArray<import("@sinclair/typebox").TObject<{
    name: import("@sinclair/typebox").TString;
    size: import("@sinclair/typebox").TInteger;
    type: import("@sinclair/typebox").TString;
    id: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    file: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TAny>;
}>>>;
//# sourceMappingURL=FileDropTarget.d.ts.map
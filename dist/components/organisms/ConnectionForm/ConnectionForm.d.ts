/** Choose a saved credential, or enter a new username and password. Never submits. */
export declare const ConnectionForm: import("@/contract").ChatComponent<import("@sinclair/typebox").TObject<{
    fieldName: import("@sinclair/typebox").TString;
    label: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    required: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    disabled: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    readOnly: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    value: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TObject<{
        method: import("@sinclair/typebox").TLiteral<"saved">;
        credential: import("@sinclair/typebox").TString;
    }>, import("@sinclair/typebox").TObject<{
        method: import("@sinclair/typebox").TLiteral<"new">;
        username: import("@sinclair/typebox").TString;
        password: import("@sinclair/typebox").TString;
        saveAs: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    }>]>>;
} & {
    credentialOptions: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TArray<import("@sinclair/typebox").TObject<{
        value: import("@sinclair/typebox").TString;
        label: import("@sinclair/typebox").TString;
        description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
        meta: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
        disabled: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    }>>>;
    allowSave: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    newLabel: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    providerName: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    providerLogoUrl: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    signInLabel: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    signInDescription: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    showShortcuts: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
}>, import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TObject<{
    method: import("@sinclair/typebox").TLiteral<"saved">;
    credential: import("@sinclair/typebox").TString;
}>, import("@sinclair/typebox").TObject<{
    method: import("@sinclair/typebox").TLiteral<"new">;
    username: import("@sinclair/typebox").TString;
    password: import("@sinclair/typebox").TString;
    saveAs: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
}>]>>;
//# sourceMappingURL=ConnectionForm.d.ts.map
import { type Static } from '@sinclair/typebox';
import { type ComponentMeta } from '@/contract';
export declare const ConnectionFormValueSchema: import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TObject<{
    method: import("@sinclair/typebox").TLiteral<"saved">;
    credential: import("@sinclair/typebox").TString;
}>, import("@sinclair/typebox").TObject<{
    method: import("@sinclair/typebox").TLiteral<"new">;
    username: import("@sinclair/typebox").TString;
    password: import("@sinclair/typebox").TString;
    saveAs: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
}>]>;
export declare const ConnectionFormPropsSchema: import("@sinclair/typebox").TObject<{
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
}>;
export type ConnectionFormProps = Static<typeof ConnectionFormPropsSchema>;
export type ConnectionFormValue = Static<typeof ConnectionFormValueSchema>;
export declare const connectionFormMeta: ComponentMeta;
//# sourceMappingURL=ConnectionForm.schema.d.ts.map
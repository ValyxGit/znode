import { type Static } from '@sinclair/typebox';
import { type ComponentMeta } from '@/contract';
/** One chosen file; the same shape FileDropTarget sends. */
export declare const FileUploadItemSchema: import("@sinclair/typebox").TObject<{
    name: import("@sinclair/typebox").TString;
    size: import("@sinclair/typebox").TInteger;
    type: import("@sinclair/typebox").TString;
    id: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    file: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TAny>;
}>;
/** The chosen files. A single-file upload holds at most one. */
export declare const FileUploadValueSchema: import("@sinclair/typebox").TArray<import("@sinclair/typebox").TObject<{
    name: import("@sinclair/typebox").TString;
    size: import("@sinclair/typebox").TInteger;
    type: import("@sinclair/typebox").TString;
    id: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    file: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TAny>;
}>>;
export declare const FileUploadPropsSchema: import("@sinclair/typebox").TObject<{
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
    accept: import("@sinclair/typebox").TString;
    allowMultiple: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    maxSize: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    dropLabel: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    dropDescription: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    replaceLabel: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    upload: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TObject<{
        href: import("@sinclair/typebox").TString;
        method: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TLiteral<"POST">, import("@sinclair/typebox").TLiteral<"PUT">]>>;
        baseUrl: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
        headers: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TRecord<import("@sinclair/typebox").TString, import("@sinclair/typebox").TString>>;
    }>>;
    validation: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TObject<{
        status: import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TLiteral<"valid">, import("@sinclair/typebox").TLiteral<"invalid">]>;
        message: import("@sinclair/typebox").TString;
        details: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    }>>;
}>;
export type FileUploadProps = Static<typeof FileUploadPropsSchema>;
export type FileUploadItem = Static<typeof FileUploadItemSchema>;
export declare const fileUploadMeta: ComponentMeta;
//# sourceMappingURL=FileUpload.schema.d.ts.map
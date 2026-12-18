import { type Static } from '@sinclair/typebox';
import { type ComponentMeta } from '@/contract';
/** One chosen file, as data. Shared with FileUpload. */
export declare const FileItemSchema: import("@sinclair/typebox").TObject<{
    name: import("@sinclair/typebox").TString;
    size: import("@sinclair/typebox").TInteger;
    type: import("@sinclair/typebox").TString;
    id: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    file: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TAny>;
}>;
/** An absolute path of letters, digits, `_`, `-` and `/`, e.g. "/aiWorkflow/documents/upload". */
export declare const UPLOAD_PATH_PATTERN = "^/[A-Za-z0-9_-]+(/[A-Za-z0-9_-]+)*$";
/** An http(s) origin, optionally with a path, and no trailing slash, e.g. "https://stage-api.valyx.com". */
export declare const UPLOAD_BASE_PATTERN = "^https?://[A-Za-z0-9.-]+(:[0-9]+)?(/[A-Za-z0-9_-]+)*$";
/** A request header name: letters, digits and `-`, e.g. "X-Valyx-CSRF-Token". */
export declare const UPLOAD_HEADER_NAME_PATTERN = "^[A-Za-z0-9-]+$";
/** A request header value: printable ASCII only, so no line breaks and nothing `fetch` would refuse. */
export declare const UPLOAD_HEADER_VALUE_PATTERN = "^[\\x20-\\x7E]*$";
/**
 * Where picked files go. With it the component sends each file as soon as it is picked (multipart field `file`, with
 * the user's cookies and the host's `headers`) and keeps only `{ name, size, type, id }` in its value; the host never
 * handles the file.
 */
export declare const UploadSchema: import("@sinclair/typebox").TObject<{
    href: import("@sinclair/typebox").TString;
    method: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TLiteral<"POST">, import("@sinclair/typebox").TLiteral<"PUT">]>>;
    baseUrl: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    headers: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TRecord<import("@sinclair/typebox").TString, import("@sinclair/typebox").TString>>;
}>;
/** The chosen files. Without `allowMultiple` it holds at most one. */
export declare const FileDropTargetValueSchema: import("@sinclair/typebox").TArray<import("@sinclair/typebox").TObject<{
    name: import("@sinclair/typebox").TString;
    size: import("@sinclair/typebox").TInteger;
    type: import("@sinclair/typebox").TString;
    id: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    file: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TAny>;
}>>;
export declare const FileDropTargetPropsSchema: import("@sinclair/typebox").TObject<{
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
}>;
export type FileDropTargetProps = Static<typeof FileDropTargetPropsSchema>;
export type FileItem = Static<typeof FileItemSchema>;
export type UploadTarget = Static<typeof UploadSchema>;
export declare const fileDropTargetMeta: ComponentMeta;
//# sourceMappingURL=FileDropTarget.schema.d.ts.map
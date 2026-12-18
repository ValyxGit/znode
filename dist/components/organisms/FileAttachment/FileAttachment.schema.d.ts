import { type Static } from '@sinclair/typebox';
import { type ComponentMeta } from '@/contract';
/**
 * The only link a FileAttachment takes: Valyx's file route on its own API, as a path. The model can write cards, so
 * the pattern is what stops it putting any other link (another host, a script) in front of the user.
 */
export declare const FILE_SRC_PATTERN = "^/aiWorkflow/documents/file\\?documentRef=\\S+$";
export declare const FileAttachmentPropsSchema: import("@sinclair/typebox").TObject<{
    name: import("@sinclair/typebox").TString;
    details: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    appearance: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TLiteral<"tile">, import("@sinclair/typebox").TLiteral<"chip">]>>;
    src: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    baseUrl: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
}>;
export type FileAttachmentProps = Static<typeof FileAttachmentPropsSchema>;
export declare const fileAttachmentMeta: ComponentMeta;
//# sourceMappingURL=FileAttachment.schema.d.ts.map
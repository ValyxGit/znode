import { type Static } from '@sinclair/typebox';
import { type ComponentMeta } from '@/contract';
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
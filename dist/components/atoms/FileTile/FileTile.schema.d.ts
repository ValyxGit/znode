import { type Static } from '@sinclair/typebox';
import { type ComponentMeta } from '@/contract';
export declare const FileTilePropsSchema: import("@sinclair/typebox").TObject<{
    name: import("@sinclair/typebox").TString;
    details: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    appearance: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TLiteral<"tile">, import("@sinclair/typebox").TLiteral<"chip">]>>;
    downloadUrl: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
}>;
export type FileTileProps = Static<typeof FileTilePropsSchema>;
export declare const fileTileMeta: ComponentMeta;
//# sourceMappingURL=FileTile.schema.d.ts.map
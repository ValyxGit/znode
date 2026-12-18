import { type Static } from '@sinclair/typebox';
import { type ComponentMeta } from '@/contract';
export declare const SeparatorPropsSchema: import("@sinclair/typebox").TObject<{
    orientation: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TLiteral<"horizontal">, import("@sinclair/typebox").TLiteral<"vertical">]>>;
}>;
export type SeparatorProps = Static<typeof SeparatorPropsSchema>;
export declare const separatorMeta: ComponentMeta;
//# sourceMappingURL=Separator.schema.d.ts.map
import { type Static } from '@sinclair/typebox';
import { type ComponentMeta } from '@/contract';
export declare const StatusToneSchema: import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TLiteral<"neutral">, import("@sinclair/typebox").TLiteral<"success">, import("@sinclair/typebox").TLiteral<"warning">, import("@sinclair/typebox").TLiteral<"danger">, import("@sinclair/typebox").TLiteral<"brand">]>;
export declare const StatusBadgePropsSchema: import("@sinclair/typebox").TObject<{
    label: import("@sinclair/typebox").TString;
    tone: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TLiteral<"neutral">, import("@sinclair/typebox").TLiteral<"success">, import("@sinclair/typebox").TLiteral<"warning">, import("@sinclair/typebox").TLiteral<"danger">, import("@sinclair/typebox").TLiteral<"brand">]>>;
}>;
export type StatusBadgeProps = Static<typeof StatusBadgePropsSchema>;
export type StatusTone = Static<typeof StatusToneSchema>;
export declare const statusBadgeMeta: ComponentMeta;
//# sourceMappingURL=StatusBadge.schema.d.ts.map
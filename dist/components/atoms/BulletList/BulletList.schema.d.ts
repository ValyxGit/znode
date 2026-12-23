import { type Static } from '@sinclair/typebox';
import { type ComponentMeta } from '@/contract';
export declare const BulletListPropsSchema: import("@sinclair/typebox").TObject<{
    label: import("@sinclair/typebox").TString;
    description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    items: import("@sinclair/typebox").TArray<import("@sinclair/typebox").TString>;
    appearance: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TLiteral<"bullet">, import("@sinclair/typebox").TLiteral<"numbered">]>>;
}>;
export type BulletListProps = Static<typeof BulletListPropsSchema>;
export declare const bulletListMeta: ComponentMeta;
//# sourceMappingURL=BulletList.schema.d.ts.map
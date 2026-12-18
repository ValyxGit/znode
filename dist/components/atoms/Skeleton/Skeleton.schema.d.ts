import { type Static } from '@sinclair/typebox';
import { type ComponentMeta } from '@/contract';
export declare const SkeletonPropsSchema: import("@sinclair/typebox").TObject<{
    lines: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    label: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
}>;
export type SkeletonProps = Static<typeof SkeletonPropsSchema>;
export declare const skeletonMeta: ComponentMeta;
//# sourceMappingURL=Skeleton.schema.d.ts.map
import { type Static } from '@sinclair/typebox';
import { type ComponentMeta } from '@/contract';
export declare const ActivityDetailsItemSchema: import("@sinclair/typebox").TObject<{
    label: import("@sinclair/typebox").TString;
    value: import("@sinclair/typebox").TString;
}>;
export declare const ActivityDetailsPropsSchema: import("@sinclair/typebox").TObject<{
    label: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    items: import("@sinclair/typebox").TArray<import("@sinclair/typebox").TObject<{
        label: import("@sinclair/typebox").TString;
        value: import("@sinclair/typebox").TString;
    }>>;
    appearance: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TLiteral<"grid">, import("@sinclair/typebox").TLiteral<"bordered">]>>;
}>;
export type ActivityDetailsProps = Static<typeof ActivityDetailsPropsSchema>;
export declare const activityDetailsMeta: ComponentMeta;
//# sourceMappingURL=ActivityDetails.schema.d.ts.map
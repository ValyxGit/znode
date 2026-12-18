import { type Static } from '@sinclair/typebox';
import { type ComponentMeta } from '@/contract';
export declare const StepSchema: import("@sinclair/typebox").TObject<{
    label: import("@sinclair/typebox").TString;
    description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
}>;
export declare const StepListPropsSchema: import("@sinclair/typebox").TObject<{
    label: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    steps: import("@sinclair/typebox").TArray<import("@sinclair/typebox").TObject<{
        label: import("@sinclair/typebox").TString;
        description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    }>>;
    collapsible: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
}>;
export type Step = Static<typeof StepSchema>;
export type StepListProps = Static<typeof StepListPropsSchema>;
export declare const stepListMeta: ComponentMeta;
//# sourceMappingURL=StepList.schema.d.ts.map
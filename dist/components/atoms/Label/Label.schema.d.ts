import { type Static } from '@sinclair/typebox';
import { type ComponentMeta } from '@/contract';
export declare const LabelPropsSchema: import("@sinclair/typebox").TObject<{
    label: import("@sinclair/typebox").TString;
    description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
}>;
export type LabelProps = Static<typeof LabelPropsSchema>;
export declare const labelMeta: ComponentMeta;
//# sourceMappingURL=Label.schema.d.ts.map
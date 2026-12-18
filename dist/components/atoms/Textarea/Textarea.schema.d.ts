import { type Static } from '@sinclair/typebox';
import { type ComponentMeta } from '@/contract';
export declare const TextareaValueSchema: import("@sinclair/typebox").TString;
export declare const TextareaPropsSchema: import("@sinclair/typebox").TObject<{
    fieldName: import("@sinclair/typebox").TString;
    label: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    required: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    disabled: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    readOnly: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    value: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
} & {
    placeholder: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    maxLength: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    rows: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
}>;
export type TextareaProps = Static<typeof TextareaPropsSchema>;
export declare const textareaMeta: ComponentMeta;
//# sourceMappingURL=Textarea.schema.d.ts.map
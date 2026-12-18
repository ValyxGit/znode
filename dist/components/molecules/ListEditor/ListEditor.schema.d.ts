import { type Static } from '@sinclair/typebox';
import { type ComponentMeta } from '@/contract';
/** The items, in order. */
export declare const ListEditorValueSchema: import("@sinclair/typebox").TArray<import("@sinclair/typebox").TString>;
export declare const ListEditorPropsSchema: import("@sinclair/typebox").TObject<{
    fieldName: import("@sinclair/typebox").TString;
    label: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    required: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    disabled: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    readOnly: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    value: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TArray<import("@sinclair/typebox").TString>>;
} & {
    itemLabel: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    addLabel: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    placeholder: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    minItems: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    maxItems: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
}>;
export type ListEditorProps = Static<typeof ListEditorPropsSchema>;
export type ListEditorValue = Static<typeof ListEditorValueSchema>;
export declare const listEditorMeta: ComponentMeta;
//# sourceMappingURL=ListEditor.schema.d.ts.map
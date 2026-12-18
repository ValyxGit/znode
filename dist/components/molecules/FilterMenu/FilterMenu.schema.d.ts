import { type Static } from '@sinclair/typebox';
import { type ComponentMeta } from '@/contract';
export declare const FilterMenuValueSchema: import("@sinclair/typebox").TArray<import("@sinclair/typebox").TString>;
export declare const FilterMenuPropsSchema: import("@sinclair/typebox").TObject<{
    fieldName: import("@sinclair/typebox").TString;
    label: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    required: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    disabled: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    readOnly: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    value: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TArray<import("@sinclair/typebox").TString>>;
} & {
    label: import("@sinclair/typebox").TString;
    options: import("@sinclair/typebox").TArray<import("@sinclair/typebox").TObject<{
        value: import("@sinclair/typebox").TString;
        label: import("@sinclair/typebox").TString;
        description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
        meta: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
        disabled: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    }>>;
    trigger: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TLiteral<"button">, import("@sinclair/typebox").TLiteral<"icon">]>>;
    allLabel: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    searchPlaceholder: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    allowSearch: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    applyLabel: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
}>;
export type FilterMenuProps = Static<typeof FilterMenuPropsSchema>;
export declare const filterMenuMeta: ComponentMeta;
//# sourceMappingURL=FilterMenu.schema.d.ts.map
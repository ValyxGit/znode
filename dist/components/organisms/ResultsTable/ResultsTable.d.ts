import { type DataTableRow } from '@/components/molecules/DataTableBase';
/** Matches when every word of the query appears somewhere in the row. */
export declare function matchesSearch(row: DataTableRow, query: string): boolean;
/** A report with totals, search, column filters and a table. Never submits. */
export declare const ResultsTable: import("@/contract").ChatComponent<import("@sinclair/typebox").TObject<{
    fieldName: import("@sinclair/typebox").TString;
    label: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    required: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    disabled: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    readOnly: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    value: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TObject<{
        search: import("@sinclair/typebox").TString;
        filters: import("@sinclair/typebox").TRecord<import("@sinclair/typebox").TString, import("@sinclair/typebox").TArray<import("@sinclair/typebox").TString>>;
        row: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
        action: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TLiteral<"edit">>;
    }>>;
} & {
    metrics: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TArray<import("@sinclair/typebox").TObject<{
        label: import("@sinclair/typebox").TString;
        value: import("@sinclair/typebox").TString;
    }>>>;
    columns: import("@sinclair/typebox").TArray<import("@sinclair/typebox").TObject<{
        key: import("@sinclair/typebox").TString;
        label: import("@sinclair/typebox").TString;
        kind: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TLiteral<"text">, import("@sinclair/typebox").TLiteral<"number">, import("@sinclair/typebox").TLiteral<"badge">]>>;
        align: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TLiteral<"start">, import("@sinclair/typebox").TLiteral<"end">]>>;
        emphasis: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    }>>;
    rows: import("@sinclair/typebox").TArray<import("@sinclair/typebox").TObject<{
        value: import("@sinclair/typebox").TString;
        cells: import("@sinclair/typebox").TRecord<import("@sinclair/typebox").TString, import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TString, import("@sinclair/typebox").TObject<{
            text: import("@sinclair/typebox").TString;
            description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
            tone: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TLiteral<"neutral">, import("@sinclair/typebox").TLiteral<"success">, import("@sinclair/typebox").TLiteral<"warning">, import("@sinclair/typebox").TLiteral<"danger">, import("@sinclair/typebox").TLiteral<"brand">]>>;
            href: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
            isPreviewable: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
        }>]>>;
    }>>;
    allowSearch: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    searchPlaceholder: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    filters: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TArray<import("@sinclair/typebox").TObject<{
        column: import("@sinclair/typebox").TString;
        allLabel: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
        searchPlaceholder: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    }>>>;
    allowOpenRow: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    allowEdit: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    downloadUrl: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    emptyMessage: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    maxHeight: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    baseUrl: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
}>, import("@sinclair/typebox").TObject<{
    search: import("@sinclair/typebox").TString;
    filters: import("@sinclair/typebox").TRecord<import("@sinclair/typebox").TString, import("@sinclair/typebox").TArray<import("@sinclair/typebox").TString>>;
    row: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    action: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TLiteral<"edit">>;
}>>;
//# sourceMappingURL=ResultsTable.d.ts.map
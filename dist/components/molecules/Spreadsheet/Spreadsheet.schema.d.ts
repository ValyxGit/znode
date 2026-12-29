import { type Static } from '@sinclair/typebox';
import { type ComponentMeta } from '@/contract';
export declare const SheetSchema: import("@sinclair/typebox").TObject<{
    name: import("@sinclair/typebox").TString;
    rows: import("@sinclair/typebox").TArray<import("@sinclair/typebox").TArray<import("@sinclair/typebox").TString>>;
    selectedRows: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TArray<import("@sinclair/typebox").TObject<{
        row: import("@sinclair/typebox").TInteger;
        cells: import("@sinclair/typebox").TArray<import("@sinclair/typebox").TString>;
    }>>>;
}>;
export declare const SpreadsheetValueSchema: import("@sinclair/typebox").TArray<import("@sinclair/typebox").TObject<{
    name: import("@sinclair/typebox").TString;
    rows: import("@sinclair/typebox").TArray<import("@sinclair/typebox").TArray<import("@sinclair/typebox").TString>>;
    selectedRows: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TArray<import("@sinclair/typebox").TObject<{
        row: import("@sinclair/typebox").TInteger;
        cells: import("@sinclair/typebox").TArray<import("@sinclair/typebox").TString>;
    }>>>;
}>>;
export declare const SpreadsheetPropsSchema: import("@sinclair/typebox").TObject<{
    fieldName: import("@sinclair/typebox").TString;
    label: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    required: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    disabled: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    readOnly: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    value: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TArray<import("@sinclair/typebox").TObject<{
        name: import("@sinclair/typebox").TString;
        rows: import("@sinclair/typebox").TArray<import("@sinclair/typebox").TArray<import("@sinclair/typebox").TString>>;
        selectedRows: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TArray<import("@sinclair/typebox").TObject<{
            row: import("@sinclair/typebox").TInteger;
            cells: import("@sinclair/typebox").TArray<import("@sinclair/typebox").TString>;
        }>>>;
    }>>>;
} & {
    src: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    fileName: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    format: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TLiteral<"xlsx">, import("@sinclair/typebox").TLiteral<"xls">, import("@sinclair/typebox").TLiteral<"csv">]>>;
    allowEdit: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    allowSortAndFilter: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    allowSelectRows: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    allowAsk: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    activeSheet: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    activeCell: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    visibleRows: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    allowDownload: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    downloadLabel: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
}>;
export type Sheet = Static<typeof SheetSchema>;
export type SpreadsheetProps = Static<typeof SpreadsheetPropsSchema>;
export type SpreadsheetValue = Static<typeof SpreadsheetValueSchema>;
export declare const spreadsheetMeta: ComponentMeta;
//# sourceMappingURL=Spreadsheet.schema.d.ts.map
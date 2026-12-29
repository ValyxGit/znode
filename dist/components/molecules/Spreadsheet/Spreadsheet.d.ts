/**
 * Excel-style worksheet (Figma "Spreadsheet editor"): the selected cell's address and value, a grid with column
 * letters, row numbers and a pinned first row, and sheet tabs. Shows `value`, or reads `src` with SheetJS; Univer
 * draws the grid (univerGrid.ts). Sorting and filtering are ways to look at the sheet: rows keep the file's numbers and
 * order in everything this sends. Reading follows zoolander's SpreadsheetRenderer.
 */
export declare const Spreadsheet: import("@/contract").ChatComponent<import("@sinclair/typebox").TObject<{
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
}>, import("@sinclair/typebox").TArray<import("@sinclair/typebox").TObject<{
    name: import("@sinclair/typebox").TString;
    rows: import("@sinclair/typebox").TArray<import("@sinclair/typebox").TArray<import("@sinclair/typebox").TString>>;
    selectedRows: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TArray<import("@sinclair/typebox").TObject<{
        row: import("@sinclair/typebox").TInteger;
        cells: import("@sinclair/typebox").TArray<import("@sinclair/typebox").TString>;
    }>>>;
}>>>;
//# sourceMappingURL=Spreadsheet.d.ts.map
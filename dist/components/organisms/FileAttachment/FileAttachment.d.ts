/**
 * A prepared or attached file: name, a short detail and, with `src`, a download. An .xlsx, .xls or .csv file with
 * `src` opens in a side panel as a read-only Spreadsheet with its own download; any other file only downloads.
 * `src` is a path on the API (its schema allows only Valyx's file route); the host puts its `baseUrl` in front.
 */
export declare const FileAttachment: import("@/contract").ChatComponent<import("@sinclair/typebox").TObject<{
    name: import("@sinclair/typebox").TString;
    details: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    appearance: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TLiteral<"tile">, import("@sinclair/typebox").TLiteral<"chip">]>>;
    src: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    baseUrl: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
}>, import("@sinclair/typebox").TNever>;
//# sourceMappingURL=FileAttachment.d.ts.map
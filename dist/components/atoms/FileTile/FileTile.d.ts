/** A prepared or attached file: name, a short detail and an optional download. */
export declare const FileTile: import("@/contract").ChatComponent<import("@sinclair/typebox").TObject<{
    name: import("@sinclair/typebox").TString;
    details: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    appearance: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TLiteral<"tile">, import("@sinclair/typebox").TLiteral<"chip">]>>;
    downloadUrl: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
}>, import("@sinclair/typebox").TNever>;
//# sourceMappingURL=FileTile.d.ts.map
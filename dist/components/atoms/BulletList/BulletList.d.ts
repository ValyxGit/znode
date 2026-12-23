/** A titled list of points: bullets, or numbers when the order matters. */
export declare const BulletList: import("@/contract").ChatComponent<import("@sinclair/typebox").TObject<{
    label: import("@sinclair/typebox").TString;
    description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    items: import("@sinclair/typebox").TArray<import("@sinclair/typebox").TString>;
    appearance: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TLiteral<"bullet">, import("@sinclair/typebox").TLiteral<"numbered">]>>;
}>, import("@sinclair/typebox").TNever>;
//# sourceMappingURL=BulletList.d.ts.map
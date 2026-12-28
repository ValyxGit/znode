import { type Static } from '@sinclair/typebox';
import { type ComponentMeta } from '@/contract';
export declare const EvidenceSectionSchema: import("@sinclair/typebox").TObject<{
    label: import("@sinclair/typebox").TString;
    description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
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
    emptyMessage: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
}>;
export declare const EvidencePanelPropsSchema: import("@sinclair/typebox").TObject<{
    summary: import("@sinclair/typebox").TObject<{
        label: import("@sinclair/typebox").TString;
        description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
        status: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TObject<{
            label: import("@sinclair/typebox").TString;
            tone: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TLiteral<"neutral">, import("@sinclair/typebox").TLiteral<"success">, import("@sinclair/typebox").TLiteral<"warning">, import("@sinclair/typebox").TLiteral<"danger">, import("@sinclair/typebox").TLiteral<"brand">]>>;
        }>>;
        details: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TArray<import("@sinclair/typebox").TObject<{
            label: import("@sinclair/typebox").TString;
            value: import("@sinclair/typebox").TString;
        }>>>;
        metrics: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TArray<import("@sinclair/typebox").TObject<{
            label: import("@sinclair/typebox").TString;
            value: import("@sinclair/typebox").TString;
        }>>>;
    }>;
    sections: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TArray<import("@sinclair/typebox").TObject<{
        label: import("@sinclair/typebox").TString;
        description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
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
        emptyMessage: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    }>>>;
    footnote: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    detailsUrl: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    detailsLabel: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    baseUrl: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
}>;
export type EvidencePanelProps = Static<typeof EvidencePanelPropsSchema>;
export declare const evidencePanelMeta: ComponentMeta;
//# sourceMappingURL=EvidencePanel.schema.d.ts.map
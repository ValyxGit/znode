import { type Static } from '@sinclair/typebox';
import { type ComponentMeta } from '@/contract';
export declare const MetricSchema: import("@sinclair/typebox").TObject<{
    label: import("@sinclair/typebox").TString;
    value: import("@sinclair/typebox").TString;
}>;
export declare const SummaryMetricsPropsSchema: import("@sinclair/typebox").TObject<{
    label: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    metrics: import("@sinclair/typebox").TArray<import("@sinclair/typebox").TObject<{
        label: import("@sinclair/typebox").TString;
        value: import("@sinclair/typebox").TString;
    }>>;
    appearance: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TLiteral<"boxed">, import("@sinclair/typebox").TLiteral<"plain">]>>;
}>;
export type SummaryMetricsProps = Static<typeof SummaryMetricsPropsSchema>;
export type Metric = Static<typeof MetricSchema>;
export declare const summaryMetricsMeta: ComponentMeta;
//# sourceMappingURL=SummaryMetrics.schema.d.ts.map
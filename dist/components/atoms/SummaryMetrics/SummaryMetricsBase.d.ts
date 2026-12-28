import type { Metric } from './SummaryMetrics.schema';
/**
 * Figures in equal columns, 12px apart. When the longest one doesn't fit its column, figures move to a new row; an
 * amount is never cut. `boxed`: Figma "Results table" totals (78px grey panel, 18/28 figures).
 * `plain`: Figma "Source evidence panel" summary (16/24 figures, no panel).
 */
export declare function SummaryMetricsBase({ metrics, label, appearance, className, }: {
    metrics: Metric[];
    label?: string;
    appearance?: 'boxed' | 'plain';
    className?: string;
}): import("react").JSX.Element;
//# sourceMappingURL=SummaryMetricsBase.d.ts.map
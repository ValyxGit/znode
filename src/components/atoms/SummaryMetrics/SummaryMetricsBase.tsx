import { cn } from '@/lib/utils';
import type { Metric } from './SummaryMetrics.schema';

/** About how wide the longest text is, in px: figures are 18px or 16px medium, labels 12px. */
function columnWidth(metrics: Metric[], boxed: boolean): number {
  const widths = metrics.flatMap(({ label, value }) => [value.length * (boxed ? 9.5 : 8.5), label.length * 5.5]);
  return Math.ceil(Math.max(72, ...widths));
}

/**
 * Figures in equal columns, 12px apart. When the longest one doesn't fit its column, figures move to a new row; an
 * amount is never cut. `boxed`: Figma "Results table" totals (78px grey panel, 18/28 figures).
 * `plain`: Figma "Source evidence panel" summary (16/24 figures, no panel).
 */
export function SummaryMetricsBase({
  metrics,
  label,
  appearance = 'boxed',
  className,
}: {
  metrics: Metric[];
  label?: string;
  appearance?: 'boxed' | 'plain';
  className?: string;
}) {
  const boxed = appearance === 'boxed';
  return (
    <dl
      aria-label={label}
      data-slot="summary-metrics"
      style={{ gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${columnWidth(metrics, boxed)}px), 1fr))` }}
      className={cn(
        'grid min-w-0 gap-3',
        boxed && 'rounded-control border border-border bg-neutral-50 p-3 dark:bg-muted',
        className,
      )}
    >
      {metrics.map((metric, index) => (
        <div key={`${metric.label}-${index}`} className={cn('flex min-w-0 flex-col', boxed && 'gap-1')}>
          <dt className="truncate text-p-xs text-muted-foreground">{metric.label}</dt>
          <dd
            className={cn(
              'font-medium break-words tabular-nums',
              boxed ? 'text-p-lg text-foreground' : 'text-p-md text-neutral-700 dark:text-foreground',
            )}
          >
            {metric.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

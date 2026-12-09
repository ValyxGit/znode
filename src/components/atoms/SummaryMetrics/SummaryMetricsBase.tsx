import { cn } from '@/lib/utils';
import type { Metric } from './SummaryMetrics.schema';

const columns = ['grid-cols-1', 'grid-cols-2', 'grid-cols-3', 'grid-cols-4'];

/**
 * Figures in equal columns, 12px apart. `boxed`: Figma "Results table" totals (78px grey panel, 18/28 figures).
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
      className={cn(
        'grid min-w-0 gap-3',
        columns[metrics.length - 1],
        boxed && 'rounded-control border border-border bg-neutral-50 p-3 dark:bg-muted',
        className,
      )}
    >
      {metrics.map((metric, index) => (
        <div key={`${metric.label}-${index}`} className={cn('flex min-w-0 flex-col', boxed && 'gap-1')}>
          <dt className="truncate text-p-xs text-muted-foreground">{metric.label}</dt>
          <dd
            className={cn(
              'truncate font-medium tabular-nums',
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

import { defineComponent } from '@/contract';
import { SummaryMetricsBase } from './SummaryMetricsBase';
import { SummaryMetricsPropsSchema, summaryMetricsMeta } from './SummaryMetrics.schema';

export const SummaryMetrics = defineComponent({
  name: 'SummaryMetrics',
  tier: 'atom',
  category: 'display',
  propsSchema: SummaryMetricsPropsSchema,
  meta: summaryMetricsMeta,
  render: function SummaryMetricsView({ props }) {
    return <SummaryMetricsBase metrics={props.metrics} label={props.label} appearance={props.appearance} />;
  },
});

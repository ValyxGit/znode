import { defineComponent } from '@/contract';
import { StatusBadgeBase } from './StatusBadgeBase';
import { StatusBadgePropsSchema, statusBadgeMeta } from './StatusBadge.schema';

export const StatusBadge = defineComponent({
  name: 'StatusBadge',
  tier: 'atom',
  category: 'display',
  propsSchema: StatusBadgePropsSchema,
  meta: statusBadgeMeta,
  render: function StatusBadgeView({ props }) {
    return <StatusBadgeBase label={props.label} tone={props.tone} />;
  },
});

import { defineComponent } from '@/contract';
import { LabelPropsSchema, labelMeta } from './Label.schema';

export const Label = defineComponent({
  name: 'Label',
  tier: 'atom',
  category: 'display',
  propsSchema: LabelPropsSchema,
  meta: labelMeta,
  render: function LabelView({ props }) {
    return (
      <div className="min-w-0 space-y-0.5">
        <p className="text-p-sm font-medium text-neutral-700 dark:text-foreground">{props.label}</p>
        {props.description && <p className="text-p-xs text-muted-foreground">{props.description}</p>}
      </div>
    );
  },
});

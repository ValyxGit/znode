import { useId } from 'react';
import { defineComponent } from '@/contract';
import { ActivityDetailsPropsSchema, activityDetailsMeta } from './ActivityDetails.schema';

export const ActivityDetails = defineComponent({
  name: 'ActivityDetails',
  tier: 'atom',
  category: 'display',
  propsSchema: ActivityDetailsPropsSchema,
  meta: activityDetailsMeta,
  render: function ActivityDetailsView({ props }) {
    const id = useId();
    return (
      <div className="min-w-0 space-y-1.5">
        {props.label && (
          <p id={id} className="text-p-sm font-medium text-neutral-700 dark:text-foreground">
            {props.label}
          </p>
        )}
        {props.appearance === 'bordered' ? (
          // Figma "Send confirmation": 36px rows, 12px inset, 4px radius.
          <dl
            aria-labelledby={props.label ? id : undefined}
            className="divide-y divide-border rounded-chip border border-border text-p-sm"
          >
            {props.items.map((item, index) => (
              <div className="flex min-h-9 items-center gap-4 px-3 py-2" key={`${item.label}-${index}`}>
                <dt className="min-w-0 text-foreground">{item.label}</dt>
                <dd className="ms-auto min-w-0 break-words text-end text-muted-foreground">{item.value}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <dl
            aria-labelledby={props.label ? id : undefined}
            className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 text-p-sm"
          >
            {props.items.map((item, index) => (
              <div className="contents" key={`${item.label}-${index}`}>
                <dt className="text-muted-foreground">{item.label}</dt>
                <dd className="break-words text-foreground">{item.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    );
  },
});

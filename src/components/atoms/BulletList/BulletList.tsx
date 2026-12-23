import { useId } from 'react';
import { defineComponent } from '@/contract';
import { cn } from '@/lib/utils';
import { BulletListPropsSchema, bulletListMeta } from './BulletList.schema';

/** A titled list of points: bullets, or numbers when the order matters. */
export const BulletList = defineComponent({
  name: 'BulletList',
  tier: 'atom',
  category: 'display',
  propsSchema: BulletListPropsSchema,
  meta: bulletListMeta,
  render: function BulletListView({ props }) {
    const { label, description, items, appearance = 'bullet' } = props;
    const id = useId();
    const numbered = appearance === 'numbered';
    const List = numbered ? 'ol' : 'ul';

    return (
      <div className="min-w-0 space-y-2">
        <div>
          <p id={`${id}-label`} className="text-label text-foreground">
            {label}
          </p>
          {description && (
            <p id={`${id}-description`} className="text-description text-muted-foreground">
              {description}
            </p>
          )}
        </div>
        <List
          aria-labelledby={`${id}-label`}
          aria-describedby={description ? `${id}-description` : undefined}
          className={cn(
            'space-y-1.5 text-p-sm text-neutral-700 dark:text-foreground',
            numbered
              ? 'list-decimal ps-6 marker:tabular-nums marker:text-muted-foreground'
              : 'list-disc ps-5 marker:text-brand-500',
          )}
        >
          {items.map((item, index) => (
            <li key={index} className="wrap-anywhere">
              {item}
            </li>
          ))}
        </List>
      </div>
    );
  },
});

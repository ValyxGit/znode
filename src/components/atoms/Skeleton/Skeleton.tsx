import { defineComponent } from '@/contract';
import { SkeletonPropsSchema, skeletonMeta } from './Skeleton.schema';

export const Skeleton = defineComponent({
  name: 'Skeleton',
  tier: 'atom',
  category: 'display',
  propsSchema: SkeletonPropsSchema,
  meta: skeletonMeta,
  render: function SkeletonView({ props }) {
    const { lines = 3, label = 'Loading…' } = props;
    return (
      <div role="status" aria-label={label} className="space-y-2">
        {Array.from({ length: lines }, (_, index) => (
          <div
            key={index}
            aria-hidden="true"
            className="h-4 animate-pulse rounded-md bg-accent motion-reduce:animate-none"
            style={{ width: index === lines - 1 && lines > 1 ? '60%' : '100%' }}
          />
        ))}
      </div>
    );
  },
});

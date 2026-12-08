import { HugeiconsIcon } from '@hugeicons/react';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

function CardIcon({
  icon,
  className,
}: {
  icon: ComponentProps<typeof HugeiconsIcon>['icon'];
  className?: string;
}) {
  return (
    <span
      data-slot="card-icon"
      className={cn(
        'flex size-8 shrink-0 items-center justify-center rounded-control border border-neutral-100 bg-neutral-50 text-muted-foreground dark:border-border dark:bg-muted',
        className,
      )}
    >
      <HugeiconsIcon icon={icon} size={16} strokeWidth={1.5} aria-hidden="true" />
    </span>
  );
}

export { CardIcon };

import { cn } from '@/lib/utils';
import { Icon, type IconData } from '@/icons';

function CardIconBase({ icon, className }: { icon: IconData; className?: string }) {
  return (
    <span
      data-slot="card-icon"
      className={cn(
        'flex size-8 shrink-0 items-center justify-center rounded-control border border-neutral-100 bg-neutral-50 text-muted-foreground dark:border-border dark:bg-muted',
        className,
      )}
    >
      <Icon icon={icon} size={16} aria-hidden="true" />
    </span>
  );
}

export { CardIconBase };

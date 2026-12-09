import { cn } from '@/lib/utils';
import type { StatusTone } from './StatusBadge.schema';

const tones: Record<StatusTone, string> = {
  neutral: 'bg-neutral-100 text-neutral-700 dark:bg-muted dark:text-foreground',
  success: 'bg-success-50 text-success-700',
  warning: 'bg-warning-50 text-warning-800',
  danger: 'bg-danger-50 text-danger-700',
  brand: 'bg-brand-50 text-brand-700',
};

/** 28px status chip (Figma "Source evidence panel" summary badge). Composed by DataTable and EvidencePanel. */
export function StatusBadgeBase({
  label,
  tone = 'neutral',
  className,
}: {
  label: string;
  tone?: StatusTone;
  className?: string;
}) {
  return (
    <span
      data-slot="status-badge"
      className={cn(
        'inline-flex h-7 max-w-full shrink-0 items-center truncate rounded-chip px-2 text-p-xs font-normal',
        tones[tone],
        className,
      )}
    >
      {label}
    </span>
  );
}

import { ArrowDown01Icon, ArrowRight01Icon } from '@hugeicons-pro/core-stroke-standard';
import { HugeiconsIcon } from '@hugeicons/react';
import type { ReactNode } from 'react';
import { Button } from '@/primitives/button';
import { Kbd } from '@/primitives/kbd';
import { cn } from '@/lib/utils';

export type ChoiceOptionRowProps = {
  label: ReactNode;
  /** Inline muted text beside the label (preset date ranges). */
  description?: ReactNode;
  /** Stacked muted line under the label (portal / upload hints). */
  subLabel?: ReactNode;
  leading?: ReactNode;
  onSelect: () => void;
  shortcut?: number | string;
  disabled?: boolean;
  expanded?: boolean;
  ariaControls?: string;
  variant?: 'surface' | 'ghost';
  className?: string;
};

/** One row in {@link ChoiceOptionsList} — shortcut, chevron, optional expand. */
export function ChoiceOptionRow({
  label,
  description,
  subLabel,
  leading,
  onSelect,
  shortcut,
  disabled,
  expanded,
  ariaControls,
  variant = 'surface',
  className,
}: ChoiceOptionRowProps) {
  const expandable = expanded !== undefined;
  const Chevron = expandable && expanded ? ArrowDown01Icon : ArrowRight01Icon;

  return (
    <Button
      type="button"
      variant="ghost"
      size="lg"
      disabled={disabled}
      aria-expanded={expandable ? expanded : undefined}
      aria-controls={expandable ? ariaControls : undefined}
      aria-keyshortcuts={shortcut !== undefined ? String(shortcut) : undefined}
      className={cn(
        'h-auto w-full justify-between whitespace-normal text-left text-p-sm font-normal',
        variant === 'ghost'
          ? 'min-h-9 gap-3 px-2 py-1 hover:bg-neutral-50 dark:hover:bg-muted'
          : 'min-h-10 px-3 py-2 hover:bg-muted',
        expandable && 'aria-expanded:bg-muted',
        className,
      )}
      onClick={onSelect}
    >
      <span className="flex min-w-0 items-start gap-3">
        {shortcut !== undefined && (
          <Kbd aria-hidden="true" className="mt-0.5 shrink-0">
            {shortcut}
          </Kbd>
        )}
        {leading}
        <span className="min-w-0 whitespace-normal">
          {description ? (
            <span className="flex min-w-0 flex-wrap items-baseline gap-x-3">
              <span className="min-w-0">{label}</span>
              <span className="text-muted-foreground">{description}</span>
            </span>
          ) : (
            label
          )}
          {subLabel && <span className="mt-1 block text-p-xs font-normal text-muted-foreground">{subLabel}</span>}
        </span>
      </span>
      <HugeiconsIcon icon={Chevron} size={16} className="shrink-0 self-center" aria-hidden="true" />
    </Button>
  );
}

ChoiceOptionRow.displayName = 'ChoiceOptionRow';


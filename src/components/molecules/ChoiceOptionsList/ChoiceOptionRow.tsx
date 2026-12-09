import { ArrowDown01Icon, ArrowRight01Icon, Tick01Icon } from '@hugeicons-pro/core-stroke-standard';
import { HugeiconsIcon } from '@hugeicons/react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { ButtonBase } from '@/components/atoms/Button';
import { KbdBase } from '@/components/atoms/Kbd';
import { cn } from '@/lib/utils';

export type ChoiceOptionRowProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onSelect'> & {
  label: ReactNode;
  /** Inline muted text beside the label (e.g. the dates of a preset range). */
  description?: ReactNode;
  /** Muted line under the label. */
  hint?: ReactNode;
  leading?: ReactNode;
  onSelect: () => void;
  shortcut?: number | string;
  /** Set for single-select rows: the row is a radio and shows a tick when selected. */
  selected?: boolean;
  /** Set for rows that open a panel underneath. */
  expanded?: boolean;
  ariaControls?: string;
  variant?: 'surface' | 'ghost';
};

/** One row of a ChoiceOptionsList: shortcut key, label, and a tick (selectable) or chevron (expandable). */
export function ChoiceOptionRow({
  label,
  description,
  hint,
  leading,
  onSelect,
  shortcut,
  selected,
  expanded,
  ariaControls,
  variant = 'surface',
  className,
  ...buttonProps
}: ChoiceOptionRowProps) {
  const expandable = expanded !== undefined;
  const selectable = selected !== undefined;

  return (
    <ButtonBase
      type="button"
      variant="ghost"
      size="lg"
      role={selectable ? 'radio' : undefined}
      aria-checked={selectable ? selected : undefined}
      aria-expanded={expandable ? expanded : undefined}
      aria-controls={expandable ? ariaControls : undefined}
      aria-keyshortcuts={shortcut !== undefined ? String(shortcut) : undefined}
      data-selected={selected || undefined}
      className={cn(
        'h-auto w-full justify-between whitespace-normal text-left text-p-sm font-normal',
        variant === 'ghost'
          ? 'min-h-9 gap-3 px-2 py-1 hover:bg-neutral-50 dark:hover:bg-muted'
          : 'min-h-10 px-3 py-2 hover:bg-muted',
        expandable && 'aria-expanded:bg-muted',
        selected && 'bg-brand-50 text-brand-700 hover:bg-brand-50 dark:bg-muted dark:text-foreground',
        className,
      )}
      onClick={onSelect}
      {...buttonProps}
    >
      <span className="flex min-w-0 items-start gap-3">
        {shortcut !== undefined && (
          <KbdBase aria-hidden="true" className="mt-0.5 shrink-0">
            {shortcut}
          </KbdBase>
        )}
        {leading}
        <span className="min-w-0 whitespace-normal">
          {description ? (
            <span className="flex min-w-0 flex-wrap items-baseline gap-x-3">
              <span className="min-w-0">{label}</span>
              <span className="text-neutral-600 dark:text-muted-foreground">{description}</span>
            </span>
          ) : (
            label
          )}
          {hint && (
            <span className="mt-1 block text-p-xs font-normal text-neutral-600 dark:text-muted-foreground">{hint}</span>
          )}
        </span>
      </span>
      {selectable ? (
        selected && (
          <HugeiconsIcon
            icon={Tick01Icon}
            size={16}
            className="shrink-0 self-center text-brand-600"
            aria-hidden="true"
          />
        )
      ) : (
        <HugeiconsIcon
          icon={expandable && expanded ? ArrowDown01Icon : ArrowRight01Icon}
          size={16}
          className="shrink-0 self-center"
          aria-hidden="true"
        />
      )}
    </ButtonBase>
  );
}

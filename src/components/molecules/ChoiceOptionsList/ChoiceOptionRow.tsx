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
  /** Trailing chevron on rows that are not selected. Default true. */
  showChevron?: boolean;
  /** neutral-700 labels instead of the foreground colour (Figma "Date range picker"). */
  subdued?: boolean;
};

/**
 * One row of a ChoiceOptionsList: number badge, label, and a chevron (or a tick once selected).
 * Figma "Single-select list / Numbered": 36px rows (48px with a hint line) 4px apart, a 20px badge and 12px gaps.
 */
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
  showChevron = true,
  subdued = false,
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
        'h-auto min-h-9 w-full justify-between gap-3 whitespace-normal rounded-control px-2 py-1 text-left text-p-sm font-normal text-foreground',
        'hover:bg-neutral-50 active:scale-100 dark:hover:bg-muted',
        subdued && 'text-neutral-700 dark:text-foreground',
        expandable && 'aria-expanded:bg-neutral-100 dark:aria-expanded:bg-muted',
        selected && 'bg-brand-50 text-brand-700 hover:bg-brand-50 dark:bg-muted dark:text-foreground',
        className,
      )}
      onClick={onSelect}
      {...buttonProps}
    >
      <span className="flex min-w-0 items-start gap-3">
        {shortcut !== undefined && (
          <KbdBase aria-hidden="true" className="shrink-0">
            {shortcut}
          </KbdBase>
        )}
        {leading}
        <span className="min-w-0 whitespace-normal">
          {description ? (
            <span className="flex min-w-0 flex-wrap items-baseline gap-x-7">
              <span className="min-w-0">{label}</span>
              <span className="text-muted-foreground">{description}</span>
            </span>
          ) : (
            label
          )}
          {hint && <span className="block text-p-xs font-normal text-muted-foreground">{hint}</span>}
        </span>
      </span>
      {selected ? (
        <HugeiconsIcon icon={Tick01Icon} size={16} className="shrink-0 self-center text-brand-600" aria-hidden="true" />
      ) : (
        showChevron && (
          <HugeiconsIcon
            icon={expandable && expanded ? ArrowDown01Icon : ArrowRight01Icon}
            size={16}
            className="shrink-0 self-center text-neutral-500"
            aria-hidden="true"
          />
        )
      )}
    </ButtonBase>
  );
}

import { ArrowRight01Icon } from '@hugeicons-pro/core-stroke-standard';
import { HugeiconsIcon } from '@hugeicons/react';
import type { ReactNode } from 'react';
import { Button } from '@/primitives/button';
import { Kbd } from '@/primitives/kbd';
import { cn } from '@/primitives/utils';

export type ChoiceOptionRowProps = {
  label: ReactNode;
  onSelect: () => void;
  /** Optional numeric shortcut shown as Kbd (matches TDS choice rows). */
  shortcut?: number | string;
  disabled?: boolean;
  expanded?: boolean;
  className?: string;
};

/** Full-width choice row with optional shortcut + chevron (TDS / Apex workflow pattern). */
export function ChoiceOptionRow({ label, onSelect, shortcut, disabled, expanded, className }: ChoiceOptionRowProps) {
  return (
    <Button
      type="button"
      size="lg"
      disabled={disabled}
      aria-expanded={expanded}
      className={cn(
        'h-auto min-h-10 w-full justify-between whitespace-normal px-3 py-2 text-left text-p-sm font-normal hover:bg-muted aria-expanded:bg-muted',
        className,
      )}
      onClick={onSelect}
    >
      <span className="flex min-w-0 items-center gap-3">
        {shortcut !== undefined && <Kbd aria-hidden="true">{shortcut}</Kbd>}
        <span className="min-w-0">{label}</span>
      </span>
      <HugeiconsIcon icon={ArrowRight01Icon} size={16} aria-hidden="true" />
    </Button>
  );
}

ChoiceOptionRow.displayName = 'ChoiceOptionRow';

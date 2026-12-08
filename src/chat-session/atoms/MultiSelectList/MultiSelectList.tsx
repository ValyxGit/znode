import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Checkbox } from '@/chat-session/atoms/Checkbox';

export type MultiSelectOption = {
  id: string;
  label: ReactNode;
  disabled?: boolean;
};

export type MultiSelectListProps = {
  options: MultiSelectOption[];
  selectedIds: string[];
  onSelectedChange: (ids: string[]) => void;
  className?: string;
  optionClassName?: string;
  'aria-label'?: string;
};

function MultiSelectList({
  options,
  selectedIds,
  onSelectedChange,
  className,
  optionClassName,
  'aria-label': ariaLabel,
}: MultiSelectListProps) {
  return (
    <fieldset aria-label={ariaLabel} className={cn('space-y-1', className)}>
      {options.map((option) => {
        const checked = selectedIds.includes(option.id);
        return (
          <label
            key={option.id}
            className={cn(
              'flex min-h-8 cursor-pointer items-center gap-2 rounded-control px-2 text-p-sm hover:bg-muted',
              option.disabled && 'cursor-not-allowed opacity-50',
              optionClassName,
            )}
          >
            <Checkbox
              checked={checked}
              disabled={option.disabled}
              onChange={(event) => {
                const next = event.currentTarget.checked;
                onSelectedChange(next ? [...selectedIds, option.id] : selectedIds.filter((id) => id !== option.id));
              }}
            />
            {option.label}
          </label>
        );
      })}
    </fieldset>
  );
}

MultiSelectList.displayName = 'MultiSelectList';

export { MultiSelectList };

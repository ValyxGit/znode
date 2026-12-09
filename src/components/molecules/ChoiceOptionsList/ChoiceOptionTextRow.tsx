import { KbdBase } from '@/components/atoms/Kbd';
import { InputBase } from '@/components/atoms/Input';
import { cn } from '@/lib/utils';

export type ChoiceOptionTextRowProps = {
  shortcut?: number | string;
  /** Accessible name of the input. */
  label: string;
  placeholder?: string;
  maxLength?: number;
  showDivider?: boolean;
  value: string;
  onChange: (value: string) => void;
  /** Enter pressed with non-blank text. */
  onCommit?: (value: string) => void;
  /** Highlights the row when its text is the current answer. */
  selected?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
};

/** The free-text "Other" row of a ChoiceOptionsList: number badge and a bordered 28px input (Figma "Other"). */
export function ChoiceOptionTextRow({
  shortcut,
  label,
  placeholder = 'Other',
  maxLength = 1600,
  showDivider = false,
  value,
  onChange,
  onCommit,
  selected = false,
  disabled,
  readOnly,
}: ChoiceOptionTextRowProps) {
  return (
    <>
      {showDivider && <hr className="border-border" />}
      <div data-selected={selected || undefined} className="flex min-h-9 min-w-0 items-center gap-3 px-2">
        {shortcut !== undefined && <KbdBase aria-hidden="true">{shortcut}</KbdBase>}
        <InputBase
          value={value}
          aria-label={label}
          aria-keyshortcuts={shortcut !== undefined ? String(shortcut) : undefined}
          placeholder={placeholder}
          maxLength={maxLength}
          disabled={disabled}
          readOnly={readOnly}
          className={cn('h-7 min-w-0 flex-1 placeholder:text-neutral-500', selected && 'border-brand-200')}
          onChange={(event) => onChange(event.currentTarget.value)}
          onKeyDown={(event) => {
            if (!onCommit || event.key !== 'Enter' || event.nativeEvent.isComposing) return;
            event.preventDefault();
            if (value.trim()) onCommit(value);
          }}
        />
      </div>
    </>
  );
}

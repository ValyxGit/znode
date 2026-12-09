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

/** The free-text "Other" row of a ChoiceOptionsList: shortcut key and an inline input. */
export function ChoiceOptionTextRow({
  shortcut,
  label,
  placeholder = 'Other',
  maxLength = 1600,
  showDivider = true,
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
      <div
        data-selected={selected || undefined}
        className={cn(
          'flex min-w-0 items-center gap-3 rounded-control px-3 py-1 focus-within:bg-neutral-50 dark:focus-within:bg-muted',
          selected && 'bg-brand-50 focus-within:bg-brand-50 dark:bg-muted',
        )}
      >
        {shortcut !== undefined && <KbdBase aria-hidden="true">{shortcut}</KbdBase>}
        <InputBase
          value={value}
          aria-label={label}
          aria-keyshortcuts={shortcut !== undefined ? String(shortcut) : undefined}
          placeholder={placeholder}
          maxLength={maxLength}
          disabled={disabled}
          readOnly={readOnly}
          className="min-w-0 flex-1 border-transparent bg-transparent px-0 shadow-none placeholder:text-muted-foreground focus-visible:border-transparent focus-visible:ring-0"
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

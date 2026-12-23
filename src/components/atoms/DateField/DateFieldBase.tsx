import { forwardRef, useId, useRef, useState } from 'react';
import * as PopoverPrimitive from '@radix-ui/react-popover';
import { DATE_FORMAT, formatDateInput, parseDateInput } from '@/lib/dateInput';
import { cn } from '@/lib/utils';
import type { ChangeTrigger } from '@/contract';
import { CalendarIcon, Icon } from '@/icons';
import { DateFieldCalendar } from './DateFieldCalendar';
import '@/styles/overlay-motion.css';

const UNREADABLE = `Enter a date as ${DATE_FORMAT}.`;

export type DateFieldChange = {
  /** `input` while typing; `commit` for a day picked in the calendar, Enter, or leaving the field. */
  trigger: ChangeTrigger;
  /** Set while the typed text is not a date; the value is "" then. */
  issue?: string;
};

export interface DateFieldBaseProps {
  /** YYYY-MM-DD, or "" while no date is chosen. */
  value: string;
  onChange: (value: string, change: DateFieldChange) => void;
  /** First and last date the calendar offers, YYYY-MM-DD. A typed date outside them is sent; the parent judges it. */
  min?: string;
  max?: string;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  /** Id of the text input, to associate with a `<label>`. */
  id?: string;
  /** Accessible name when a visible label is not programmatically associated. */
  ariaLabel?: string;
  /** Id of the element that names the input, when the label is not a `<label for>` (e.g. a read-only field). */
  ariaLabelledBy?: string;
  ariaDescribedBy?: string;
  /** Accessible name of the calendar button. Default "Open calendar". */
  calendarLabel?: string;
  /** Marks the field as wrong when the parent shows the reason itself. */
  invalid?: boolean;
  /** What is wrong with the date, shown under the field. */
  error?: string;
}

/**
 * The date control every date component uses: type a date (DD/MM/YYYY), or click the calendar icon to pick one. The
 * calendar and the text are znode's own rather than the browser's, so they look and read the same everywhere.
 */
export const DateFieldBase = forwardRef<HTMLInputElement, DateFieldBaseProps>(function DateFieldBase(
  {
    value,
    onChange,
    min,
    max,
    disabled,
    readOnly,
    required,
    id,
    ariaLabel,
    ariaLabelledBy,
    ariaDescribedBy,
    calendarLabel = 'Open calendar',
    invalid = false,
    error,
  },
  ref,
) {
  const errorId = useId();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState(() => formatDateInput(value));
  const [known, setKnown] = useState(value);
  // The reason shows once the user leaves the field, not while they are still typing.
  const [left, setLeft] = useState(false);
  const sentIssue = useRef<string | undefined>(undefined);
  const committed = useRef(value);

  // The parent changed the date itself: show that one.
  if (value !== known) {
    setKnown(value);
    setText(formatDateInput(value));
    committed.current = value;
    sentIssue.current = undefined;
  }

  const unreadable = Boolean(text.trim()) && !parseDateInput(text, { shortYear: left });
  const message = left && unreadable ? UNREADABLE : unreadable ? undefined : error;

  function send(nextText: string, trigger: ChangeTrigger) {
    const date = parseDateInput(nextText, { shortYear: trigger === 'commit' }) ?? '';
    const issue = nextText.trim() && !date ? UNREADABLE : undefined;
    setText(trigger === 'commit' && date ? formatDateInput(date) : nextText);
    setLeft(trigger === 'commit');
    const state = issue ? `unreadable: ${nextText}` : date;
    const unchanged =
      trigger === 'commit' ? state === committed.current : date === known && issue === sentIssue.current;
    if (unchanged) return;
    if (trigger === 'commit') committed.current = state;
    sentIssue.current = issue;
    setKnown(date);
    onChange(date, issue ? { trigger, issue } : { trigger });
  }

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
      <div className="min-w-0">
        <PopoverPrimitive.Anchor asChild>
          <div
            data-slot="date-field"
            className={cn(
              'relative flex h-control items-center gap-1 rounded-card border border-neutral-200 bg-background px-1',
              // A read-only date can't be changed: it takes no click (which would focus it) and shows no focus ring.
              readOnly
                ? 'pointer-events-none'
                : 'focus-within:border-brand-500 focus-within:ring-1 focus-within:ring-brand-500/20',
              (invalid || message) && 'border-danger-500',
              disabled && 'pointer-events-none opacity-50',
            )}
          >
            <PopoverPrimitive.Trigger
              type="button"
              aria-label={calendarLabel}
              disabled={disabled || readOnly}
              className="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-chip text-neutral-500 outline-none hover:bg-neutral-100 hover:text-neutral-700 focus-visible:ring-2 focus-visible:ring-brand-500/40 dark:hover:bg-muted dark:hover:text-foreground"
            >
              <Icon icon={CalendarIcon} size={14} aria-hidden="true" />
            </PopoverPrimitive.Trigger>
            <input
              ref={ref}
              id={id}
              type="text"
              autoComplete="off"
              value={text}
              placeholder={DATE_FORMAT}
              aria-label={ariaLabel}
              aria-labelledby={ariaLabelledBy}
              aria-describedby={cn(ariaDescribedBy, message && errorId) || undefined}
              aria-invalid={invalid || Boolean(message) || undefined}
              disabled={disabled}
              readOnly={readOnly}
              tabIndex={readOnly ? -1 : undefined}
              required={required}
              className={cn(
                'min-w-0 flex-1 bg-transparent text-p-sm font-normal text-neutral-700 outline-none placeholder:text-neutral-500 dark:text-foreground',
                readOnly && 'caret-transparent',
              )}
              onChange={(event) => send(event.currentTarget.value, 'input')}
              onBlur={() => {
                if (!readOnly) send(text, 'commit');
              }}
              onKeyDown={(event) => {
                if (readOnly || event.nativeEvent.isComposing) return;
                if (event.key === 'Enter') send(text, 'commit');
                if (event.key === 'ArrowDown' && event.altKey) {
                  event.preventDefault();
                  setOpen(true);
                }
              }}
            />
          </div>
        </PopoverPrimitive.Anchor>
        <p id={errorId} aria-live="polite" className="mt-1.5 text-p-xs text-danger-600 empty:hidden">
          {message}
        </p>
      </div>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          data-slot="popover-content"
          aria-label="Choose a date"
          align="start"
          sideOffset={4}
          collisionPadding={8}
          // The calendar focuses the chosen day, or today, itself.
          onOpenAutoFocus={(event) => event.preventDefault()}
          className="z-50 rounded-card border border-border bg-popover p-3 text-popover-foreground shadow-popover outline-none"
        >
          <DateFieldCalendar
            value={value}
            min={min}
            max={max}
            onSelect={(date) => {
              send(formatDateInput(date), 'commit');
              setOpen(false);
            }}
          />
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
});

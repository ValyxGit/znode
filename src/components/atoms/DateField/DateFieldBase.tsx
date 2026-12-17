/**
 * DateFieldBase — styled date input used to build date components.
 *
 * Wraps `<input type="date">` with a calendar icon on the left so
 * the appearance is consistent across browsers (the native
 * `::-webkit-calendar-picker-indicator` differs per OS/browser). The native
 * indicator spans the input, so a click anywhere opens the picker.
 *
 * Usage:
 *   <DateFieldBase value={date} onChange={setDate} />
 *   <DateFieldBase value={date} onChange={setDate} size="sm" />
 *
 * Sizes:
 *   - default (40px) — page-level forms
 *   - sm      (32px) — dense table rows / filter bars / inline editors
 */

import * as React from 'react';

import { cn } from '@/lib/utils';
import { CalendarIcon, Icon } from '@/icons';

export interface DateFieldBaseProps {
  value: string;
  onChange: (value: string) => void;
  /** Select a date, or a date and time together. */
  type?: 'date' | 'datetime-local';
  /** Native `min`/`max` for the date range. YYYY-MM-DD. */
  min?: string;
  max?: string;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  size?: 'default' | 'sm';
  /** Extra classes on the wrapper. */
  className?: string;
  /** Optional id to associate with a `<label>`. */
  id?: string;
  /** Hide the leading calendar icon — useful for ultra-dense rows. */
  hideIcon?: boolean;
  /** Forwarded to the underlying input — e.g. for blur-time validation. */
  onBlur?: React.FocusEventHandler<HTMLInputElement>;
  onFocus?: React.FocusEventHandler<HTMLInputElement>;
  onKeyDown?: React.KeyboardEventHandler<HTMLInputElement>;
  autoFocus?: boolean;
  placeholder?: string;
  /** Accessible name when a visible label is not programmatically associated. */
  ariaLabel?: string;
  /** Id of the element that names the input, when the label is not a `<label for>` (e.g. a read-only field). */
  ariaLabelledBy?: string;
  ariaDescribedBy?: string;
  invalid?: boolean;
}

export const DateFieldBase = React.forwardRef<HTMLInputElement, DateFieldBaseProps>(function DateFieldBase(
  {
    value,
    onChange,
    type = 'date',
    min,
    max,
    disabled,
    readOnly,
    required,
    size = 'default',
    className,
    id,
    hideIcon = false,
    onBlur,
    onFocus,
    onKeyDown,
    autoFocus,
    placeholder,
    ariaLabel,
    ariaLabelledBy,
    ariaDescribedBy,
    invalid = false,
  },
  ref,
) {
  const heightClass = size === 'sm' ? 'h-8' : 'h-10';
  const paddingClass = size === 'sm' ? 'px-2' : 'px-3.5';
  const gapClass = size === 'sm' ? 'gap-1.5' : 'gap-2.5';
  const iconSize = size === 'sm' ? 14 : 16;

  return (
    <div
      className={cn(
        'relative flex items-center bg-white border border-neutral-200 rounded-card',
        // A read-only date can't be changed: it takes no click (which would focus it or open the picker) and shows
        // no focus ring.
        readOnly
          ? 'pointer-events-none'
          : 'focus-within:border-brand-500 focus-within:ring-1 focus-within:ring-brand-500/20',
        heightClass,
        paddingClass,
        gapClass,
        disabled && 'opacity-50 pointer-events-none',
        className,
      )}
    >
      {!hideIcon && <Icon icon={CalendarIcon} size={iconSize} className="text-neutral-500 shrink-0" />}
      <input
        ref={ref}
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        onFocus={onFocus}
        onKeyDown={onKeyDown}
        autoFocus={autoFocus}
        placeholder={placeholder}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        aria-describedby={ariaDescribedBy}
        aria-invalid={invalid || undefined}
        min={min}
        max={max}
        disabled={disabled}
        readOnly={readOnly}
        tabIndex={readOnly ? -1 : undefined}
        required={required}
        className={cn(
          'flex-1 min-w-0 bg-transparent text-p-sm text-neutral-700 leading-[20px] outline-none font-normal',
          readOnly && 'caret-transparent',
          // The native picker indicator spans the whole field, so a click anywhere opens it.
          '[&::-webkit-calendar-picker-indicator]:absolute',
          '[&::-webkit-calendar-picker-indicator]:inset-0',
          '[&::-webkit-calendar-picker-indicator]:w-full',
          '[&::-webkit-calendar-picker-indicator]:h-full',
          '[&::-webkit-calendar-picker-indicator]:opacity-0',
          '[&::-webkit-calendar-picker-indicator]:cursor-pointer',
          // Some Chromium builds add up/down spinners on date inputs — kill them.
          '[&::-webkit-inner-spin-button]:hidden',
          '[&::-webkit-clear-button]:hidden',
        )}
      />
    </div>
  );
});

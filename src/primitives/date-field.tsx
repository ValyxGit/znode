/**
 * DateField — single canonical date input for the app.
 *
 * Wraps `<input type="date">` with a hugeicons calendar glyph on the left so
 * the appearance is consistent across browsers (the native
 * `::-webkit-calendar-picker-indicator` differs per OS/browser). The native
 * indicator can span the input or be replaced by a separate calendar button.
 *
 * Usage:
 *   <DateField value={date} onChange={setDate} />
 *   <DateField value={date} onChange={setDate} size="sm" />
 *
 * Sizes:
 *   - default (40px) — page-level forms
 *   - sm      (32px) — dense table rows / filter bars / inline editors
 */

import { HugeiconsIcon } from "@hugeicons/react";
import { Calendar03Icon } from "@hugeicons-pro/core-stroke-standard";
import * as React from "react";

import { cn } from "./utils";
import { Button } from "./button";

interface DateFieldProps {
  value: string;
  onChange: (value: string) => void;
  /** Select a date, or a date and time together. */
  type?: "date" | "datetime-local";
  /** Native `min`/`max` for the date range. YYYY-MM-DD. */
  min?: string;
  max?: string;
  disabled?: boolean;
  required?: boolean;
  size?: "default" | "sm";
  /** Extra classes on the wrapper. */
  className?: string;
  /** Optional id to associate with a `<label>`. */
  id?: string;
  /** Hide the leading calendar icon — useful for ultra-dense rows. */
  hideIcon?: boolean;
  /** Separate the calendar action from the typeable date segments. */
  calendarButtonLabel?: string;
  /** Forwarded to the underlying input — e.g. for blur-time validation. */
  onBlur?: React.FocusEventHandler<HTMLInputElement>;
  onFocus?: React.FocusEventHandler<HTMLInputElement>;
  onKeyDown?: React.KeyboardEventHandler<HTMLInputElement>;
  autoFocus?: boolean;
  placeholder?: string;
  /** Accessible name when a visible label is not programmatically associated. */
  ariaLabel?: string;
  ariaDescribedBy?: string;
  invalid?: boolean;
}

export const DateField = React.forwardRef<HTMLInputElement, DateFieldProps>(function DateField(
  {
    value,
    onChange,
    type = "date",
    min,
    max,
    disabled,
    required,
    size = "default",
    className,
    id,
    hideIcon = false,
    calendarButtonLabel,
    onBlur,
    onFocus,
    onKeyDown,
    autoFocus,
    placeholder,
    ariaLabel,
    ariaDescribedBy,
    invalid = false,
  },
  ref,
) {
  const heightClass = size === "sm" ? "h-8" : "h-10";
  const paddingClass = size === "sm" ? "px-2" : "px-3";
  const gapClass = size === "sm" ? "gap-1.5" : "gap-2";
  const iconSize = size === "sm" ? 14 : 16;

  return (
    <div
      className={cn(
        "relative flex items-center bg-white border border-neutral-200 rounded-card",
        "focus-within:border-brand-500 focus-within:ring-1 focus-within:ring-brand-500/20",
        heightClass,
        paddingClass,
        gapClass,
        disabled && "opacity-50 pointer-events-none",
        className,
      )}
    >
      {calendarButtonLabel ? (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="size-5 text-neutral-500"
          aria-label={calendarButtonLabel}
          disabled={disabled}
          onClick={(event) => {
            const input = event.currentTarget.nextElementSibling;
            if (!(input instanceof HTMLInputElement)) return;
            input.focus();
            input.showPicker?.();
          }}
        >
          <HugeiconsIcon icon={Calendar03Icon} size={iconSize} aria-hidden="true" />
        </Button>
      ) : !hideIcon ? (
        <HugeiconsIcon
          icon={Calendar03Icon}
          size={iconSize}
          className="text-neutral-500 shrink-0"
        />
      ) : null}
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
        aria-describedby={ariaDescribedBy}
        aria-invalid={invalid || undefined}
        min={min}
        max={max}
        disabled={disabled}
        required={required}
        className={cn(
          "flex-1 min-w-0 bg-transparent text-p-sm text-neutral-700 leading-[20px] outline-none font-normal",
          // Keep the native hit area for fields without a separate picker button.
          calendarButtonLabel
            ? "[&::-webkit-calendar-picker-indicator]:hidden"
            : [
                "[&::-webkit-calendar-picker-indicator]:absolute",
                "[&::-webkit-calendar-picker-indicator]:inset-0",
                "[&::-webkit-calendar-picker-indicator]:w-full",
                "[&::-webkit-calendar-picker-indicator]:h-full",
                "[&::-webkit-calendar-picker-indicator]:opacity-0",
                "[&::-webkit-calendar-picker-indicator]:cursor-pointer",
              ],
          // Some Chromium builds add up/down spinners on date inputs — kill them.
          "[&::-webkit-inner-spin-button]:hidden",
          "[&::-webkit-clear-button]:hidden",
        )}
      />
    </div>
  );
});

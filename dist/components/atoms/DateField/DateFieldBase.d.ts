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
export declare const DateFieldBase: React.ForwardRefExoticComponent<DateFieldBaseProps & React.RefAttributes<HTMLInputElement>>;
//# sourceMappingURL=DateFieldBase.d.ts.map
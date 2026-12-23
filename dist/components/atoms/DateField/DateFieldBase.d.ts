import type { ChangeTrigger } from '@/contract';
import '@/styles/overlay-motion.css';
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
export declare const DateFieldBase: import("react").ForwardRefExoticComponent<DateFieldBaseProps & import("react").RefAttributes<HTMLInputElement>>;
//# sourceMappingURL=DateFieldBase.d.ts.map
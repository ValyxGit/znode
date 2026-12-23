import type { ReactNode } from 'react';
export type FieldFrameProps = {
    label?: string;
    description?: string;
    required?: boolean;
    /**
     * `field` (default): a small label above a control.
     * `question`: a heading for an organism that is the main question of a card (SingleSelect, DateRange, …).
     * `row`: a label in a column of at least 64px beside the control, for one line of a larger form (the "To" and
     * "Subject" lines of EmailDraft). The description is read by screen readers only.
     */
    variant?: 'field' | 'question' | 'row';
    /** `question` only: an icon or logo tile before the heading (e.g. the email or provider mark). */
    leading?: ReactNode;
    /** `question` only: a control at the end of the heading row (e.g. close or back). */
    end?: ReactNode;
    /** Id of the control the label names (a `<label for>`). For `field` and `row`. */
    htmlFor?: string;
    /** Id for the label text, referenced by the group's `aria-labelledby`. */
    labelId?: string;
    descriptionId?: string;
    className?: string;
    children: ReactNode;
};
/**
 * Label, required marker and helper text around a component's control. Every field uses it, so they all look alike.
 * Every variant uses the same type, set by `--text-label` and `--text-description` in `src/styles/theme.css` (see the
 * component-typography skill). The red star is the only visible sign that a field is required.
 */
export declare function FieldFrame({ label, description, required, variant, leading, end, htmlFor, labelId, descriptionId, className, children, }: FieldFrameProps): import("react").JSX.Element;
//# sourceMappingURL=FieldFrame.d.ts.map
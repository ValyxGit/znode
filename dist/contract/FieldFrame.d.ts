import type { ReactNode } from 'react';
export type FieldFrameProps = {
    label?: string;
    description?: string;
    required?: boolean;
    /**
     * `field` (default): a small label above a control.
     * `question`: a heading for an organism that is the main question of a card (SingleSelect, DateRange, …).
     * `row`: a muted label in a 64px column beside the control, for one line of a larger form (the "To" and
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
 * Type follows the Figma components: a 14/20 medium heading with a 12/20 muted description under it (a 40px block),
 * and 14/20 regular-weight field labels.
 */
export declare function FieldFrame({ label, description, required, variant, leading, end, htmlFor, labelId, descriptionId, className, children, }: FieldFrameProps): import("react").JSX.Element;
//# sourceMappingURL=FieldFrame.d.ts.map
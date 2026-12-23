import type { Ref } from 'react';
import { type DateFieldChange } from '@/components/atoms/DateField';
import type { SingleSelectProps } from './SingleSelect.schema';
type OtherFieldProps = {
    inputType: NonNullable<SingleSelectProps['otherInputType']>;
    /** Accessible name: the "Other" option's label. */
    label: string;
    placeholder?: string;
    value: string;
    required?: boolean;
    disabled?: boolean;
    readOnly?: boolean;
    /** Receives the control, so the parent can focus it when "Other" is picked. */
    fieldRef: Ref<HTMLElement>;
    /** `change` comes from the date picker, which decides itself when a date is final. */
    onChange: (value: string, change?: DateFieldChange) => void;
    /** Enter, or leaving the field; not used by the date picker. */
    onCommit: () => void;
};
/** The field under a chosen "Other" option: a text box, a text area or a date picker, by `inputType`. */
export declare function OtherField({ inputType, label, placeholder, value, required, disabled, readOnly, fieldRef, onChange, onCommit, }: OtherFieldProps): import("react").JSX.Element;
export {};
//# sourceMappingURL=OtherField.d.ts.map
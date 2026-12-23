import type { KeyboardEvent, Ref } from 'react';
import { DateFieldBase, type DateFieldChange } from '@/components/atoms/DateField';
import { InputBase } from '@/components/atoms/Input';
import { TextareaBase } from '@/components/atoms/Textarea';
import { readOnlyProps } from '@/lib/readOnly';
import type { SingleSelectProps } from './SingleSelect.schema';

const MAX_LENGTH = 1600;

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
export function OtherField({
  inputType,
  label,
  placeholder,
  value,
  required,
  disabled,
  readOnly,
  fieldRef,
  onChange,
  onCommit,
}: OtherFieldProps) {
  function commitOnEnter(event: KeyboardEvent) {
    if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;
    event.preventDefault();
    onCommit();
  }

  if (inputType === 'date') {
    return (
      <DateFieldBase
        ref={fieldRef as Ref<HTMLInputElement>}
        ariaLabel={label}
        value={value}
        required={required}
        disabled={disabled}
        readOnly={readOnly}
        onChange={onChange}
      />
    );
  }

  const shared = {
    ...(readOnly && readOnlyProps(undefined)),
    'aria-label': label,
    placeholder,
    value,
    required,
    disabled,
    readOnly,
    onBlur: onCommit,
  };
  // Enter starts a new line in a text area, so only leaving it commits.
  if (inputType === 'textarea') {
    return (
      <TextareaBase
        {...shared}
        ref={fieldRef as Ref<HTMLTextAreaElement>}
        rows={3}
        maxLength={MAX_LENGTH}
        onChange={(event) => onChange(event.currentTarget.value)}
      />
    );
  }
  return (
    <InputBase
      {...shared}
      ref={fieldRef as Ref<HTMLInputElement>}
      type={inputType}
      inputMode={inputType === 'number' ? 'decimal' : undefined}
      maxLength={MAX_LENGTH}
      onChange={(event) => onChange(event.currentTarget.value)}
      onKeyDown={commitOnEnter}
    />
  );
}

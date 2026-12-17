import { useId, useRef, useState } from 'react';
import { readOnlyProps } from '@/lib/readOnly';
import { FieldFrame, defineComponent, type ValueIssue } from '@/contract';
import { InputBase } from './InputBase';
import { InputPropsSchema, InputValueSchema, inputMeta } from './Input.schema';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

export const Input = defineComponent({
  name: 'Input',
  tier: 'atom',
  category: 'field',
  propsSchema: InputPropsSchema,
  valueSchema: InputValueSchema,
  meta: inputMeta,
  validateValue: (value, { inputType }): ValueIssue[] => {
    if (!value.trim()) return [];
    if (inputType === 'email' && !EMAIL.test(value.trim()))
      return [{ path: '/', message: 'Enter a valid email address.' }];
    if (inputType === 'number' && Number.isNaN(Number(value))) return [{ path: '/', message: 'Enter a number.' }];
    if (inputType === 'time' && !TIME.test(value)) return [{ path: '/', message: 'Enter a time as HH:mm.' }];
    return [];
  },
  render: function InputView({ props, ctx }) {
    const { label, description, required, disabled, readOnly, inputType = 'text', placeholder, maxLength } = props;
    const id = useId();
    const [value, setValue] = useState(props.value ?? '');
    const committed = useRef(value);

    return (
      <FieldFrame
        label={label}
        description={description}
        required={required}
        // A read-only label must not focus the field when clicked, so it names it by id instead.
        htmlFor={readOnly ? undefined : id}
        labelId={`${id}-label`}
        descriptionId={`${id}-description`}
      >
        <InputBase
          id={id}
          type={inputType}
          inputMode={inputType === 'number' ? 'decimal' : undefined}
          value={value}
          placeholder={placeholder}
          maxLength={maxLength}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
          {...(readOnly && readOnlyProps(label ? `${id}-label` : undefined))}
          aria-describedby={description ? `${id}-description` : undefined}
          onChange={(event) => {
            setValue(event.currentTarget.value);
            ctx.emit(event.currentTarget.value, 'input');
          }}
          onBlur={() => {
            if (committed.current === value) return;
            committed.current = value;
            ctx.emit(value, 'commit');
          }}
        />
      </FieldFrame>
    );
  },
});

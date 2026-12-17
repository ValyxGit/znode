import { useId, useRef, useState } from 'react';
import { FieldFrame, defineComponent, type ValueIssue } from '@/contract';
import { DateFieldBase } from './DateFieldBase';
import { DateFieldPropsSchema, DateFieldValueSchema, dateFieldMeta } from './DateField.schema';

export const DateField = defineComponent({
  name: 'DateField',
  tier: 'atom',
  category: 'field',
  propsSchema: DateFieldPropsSchema,
  valueSchema: DateFieldValueSchema,
  meta: dateFieldMeta,
  validateValue: (value, { min, max }): ValueIssue[] => {
    if (!value) return [];
    if (min && value < min) return [{ path: '/', message: `Choose ${min} or later.` }];
    if (max && value > max) return [{ path: '/', message: `Choose ${max} or earlier.` }];
    return [];
  },
  render: function DateFieldView({ props, ctx }) {
    const { label, description, required, disabled, readOnly, min, max } = props;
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
        <DateFieldBase
          id={id}
          size="sm"
          value={value}
          min={min}
          max={max}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
          ariaLabelledBy={readOnly && label ? `${id}-label` : undefined}
          ariaDescribedBy={description ? `${id}-description` : undefined}
          onChange={(next) => {
            if (readOnly) return;
            setValue(next);
            ctx.emit(next, 'input');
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

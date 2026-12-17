import { useId, useRef, useState } from 'react';
import { readOnlyProps } from '@/lib/readOnly';
import { FieldFrame, defineComponent } from '@/contract';
import { TextareaBase } from './TextareaBase';
import { TextareaPropsSchema, TextareaValueSchema, textareaMeta } from './Textarea.schema';

export const Textarea = defineComponent({
  name: 'Textarea',
  tier: 'atom',
  category: 'field',
  propsSchema: TextareaPropsSchema,
  valueSchema: TextareaValueSchema,
  meta: textareaMeta,
  render: function TextareaView({ props, ctx }) {
    const { label, description, required, disabled, readOnly, placeholder, maxLength, rows = 4 } = props;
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
        <TextareaBase
          id={id}
          rows={rows}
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

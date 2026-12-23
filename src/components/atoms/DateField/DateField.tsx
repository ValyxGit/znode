import { useId, useState } from 'react';
import { FieldFrame, defineComponent } from '@/contract';
import { dateBoundsIssue } from '@/lib/dateRange';
import { DateFieldBase } from './DateFieldBase';
import { DateFieldPropsSchema, DateFieldValueSchema, dateFieldMeta } from './DateField.schema';

/** One date: typed as DD/MM/YYYY, or picked from a calendar opened with the icon. */
export const DateField = defineComponent({
  name: 'DateField',
  tier: 'atom',
  category: 'field',
  propsSchema: DateFieldPropsSchema,
  valueSchema: DateFieldValueSchema,
  meta: dateFieldMeta,
  validateValue: (value, props) => {
    const message = dateBoundsIssue(value, props);
    return message ? [{ path: '/', message }] : [];
  },
  render: function DateFieldView({ props, ctx }) {
    const { label, description, required, disabled, readOnly, min, max } = props;
    const id = useId();
    const [value, setValue] = useState(props.value ?? '');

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
          value={value}
          min={min}
          max={max}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
          ariaLabelledBy={readOnly && label ? `${id}-label` : undefined}
          ariaDescribedBy={description ? `${id}-description` : undefined}
          error={dateBoundsIssue(value, { min, max })}
          onChange={(next, { trigger, issue }) => {
            setValue(next);
            ctx.emit(next, trigger, issue ? [{ path: '/', message: issue }] : undefined);
          }}
        />
      </FieldFrame>
    );
  },
});

import { useId, useRef, useState } from 'react';
import { DateFieldBase } from '@/components/atoms/DateField';
import { LabelBase } from '@/components/atoms/Label';
import { FieldFrame, defineComponent, type ValueIssue } from '@/contract';
import {
  DateRangeFieldsPropsSchema,
  DateRangeFieldsValueSchema,
  dateRangeFieldsMeta,
  type DateRangeFieldsValue,
} from './DateRangeFields.schema';

export function dateRangeIssues(
  { start, end }: DateRangeFieldsValue,
  { min, max }: { min?: string; max?: string },
): ValueIssue[] {
  if (!start && !end) return [];
  if (!start) return [{ path: '/start', message: 'Enter a start date.' }];
  if (!end) return [{ path: '/end', message: 'Enter an end date.' }];
  if (end < start) return [{ path: '/end', message: 'The end date must be on or after the start date.' }];
  if (min && start < min) return [{ path: '/start', message: `Choose ${min} or later.` }];
  if (max && end > max) return [{ path: '/end', message: `Choose ${max} or earlier.` }];
  return [];
}

export const DateRangeFields = defineComponent({
  name: 'DateRangeFields',
  tier: 'molecule',
  category: 'field',
  propsSchema: DateRangeFieldsPropsSchema,
  valueSchema: DateRangeFieldsValueSchema,
  meta: dateRangeFieldsMeta,
  isEmpty: (value) => !value.start || !value.end,
  validateValue: dateRangeIssues,
  render: function DateRangeFieldsView({ props, ctx }) {
    const {
      label,
      description,
      required,
      disabled,
      readOnly,
      startLabel = 'Start date',
      endLabel = 'End date',
      min,
      max,
    } = props;
    const id = useId();
    const [value, setValue] = useState<DateRangeFieldsValue>(props.value ?? { start: '', end: '' });
    const committed = useRef(value);
    const orderError =
      value.start && value.end && value.end < value.start ? 'The end date must be on or after the start date.' : null;

    function change(part: 'start' | 'end', date: string) {
      if (readOnly) return;
      const next = { ...value, [part]: date };
      setValue(next);
      ctx.emit(next, 'input');
    }

    function commit() {
      if (committed.current === value) return;
      committed.current = value;
      ctx.emit(value, 'commit');
    }

    const part = (key: 'start' | 'end', text: string) => (
      <div className="min-w-0 space-y-0.5">
        <LabelBase htmlFor={`${id}-${key}`} className="leading-5 dark:text-foreground">
          {text}
        </LabelBase>
        <DateFieldBase
          id={`${id}-${key}`}
          value={value[key]}
          min={key === 'end' ? value.start || min : min}
          max={key === 'start' ? value.end || max : max}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
          invalid={key === 'end' && Boolean(orderError)}
          ariaDescribedBy={key === 'end' && orderError ? `${id}-error` : undefined}
          onChange={(date) => change(key, date)}
          onBlur={commit}
        />
      </div>
    );

    return (
      <FieldFrame
        label={label}
        description={description}
        required={required}
        labelId={`${id}-label`}
        descriptionId={`${id}-description`}
      >
        <div>
          <div
            role="group"
            aria-labelledby={label ? `${id}-label` : undefined}
            aria-describedby={description ? `${id}-description` : undefined}
            className="grid gap-3 sm:grid-cols-2"
          >
            {part('start', startLabel)}
            {part('end', endLabel)}
          </div>
          <p id={`${id}-error`} aria-live="polite" className="mt-1.5 text-p-xs text-danger-600 empty:hidden">
            {orderError}
          </p>
        </div>
      </FieldFrame>
    );
  },
});

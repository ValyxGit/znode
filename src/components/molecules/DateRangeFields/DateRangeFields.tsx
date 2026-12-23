import { useId, useState } from 'react';
import { DateFieldBase, type DateFieldChange } from '@/components/atoms/DateField';
import { LabelBase } from '@/components/atoms/Label';
import { FieldFrame, defineComponent, type ValueIssue } from '@/contract';
import { dateBoundsIssue } from '@/lib/dateRange';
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
  const startIssue = dateBoundsIssue(start, { min });
  if (startIssue) return [{ path: '/start', message: startIssue }];
  const endIssue = dateBoundsIssue(end, { max });
  return endIssue ? [{ path: '/end', message: endIssue }] : [];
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
    // Half-typed dates, which can't be in the value.
    const [unreadable, setUnreadable] = useState<{ start?: string; end?: string }>({});
    const orderError =
      value.start && value.end && value.end < value.start ? 'The end date must be on or after the start date.' : null;

    function change(part: 'start' | 'end', date: string, { trigger, issue }: DateFieldChange) {
      const next = { ...value, [part]: date };
      const nextUnreadable = { ...unreadable, [part]: issue };
      setValue(next);
      setUnreadable(nextUnreadable);
      const issues = (['start', 'end'] as const).flatMap((key) =>
        nextUnreadable[key] ? [{ path: `/${key}`, message: nextUnreadable[key] }] : [],
      );
      ctx.emit(next, trigger, issues);
    }

    const part = (key: 'start' | 'end', text: string) => (
      <div className="min-w-0 space-y-0.5">
        <LabelBase htmlFor={`${id}-${key}`}>{text}</LabelBase>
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
          calendarLabel={`Open calendar, ${text}`}
          error={dateBoundsIssue(value[key], { min, max })}
          onChange={(date, details) => change(key, date, details)}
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

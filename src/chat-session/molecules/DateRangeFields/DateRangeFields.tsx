import { useId } from 'react';
import { DateField } from '@/primitives/date-field';
import { Label } from '@/primitives/label';
import { validateChatProps } from '@/chat-session/protocol/validateChatProps';
import { DateRangeFieldsLlmPropsSchema, type DateRangeFieldsProps } from './DateRangeFields.schema';

export function DateRangeFields(props: DateRangeFieldsProps) {
  validateChatProps(DateRangeFieldsLlmPropsSchema, props, 'DateRangeFields', DateRangeFieldsLlmPropsSchema);
  const autoId = useId();
  const {
    start,
    end,
    onChange,
    startLabel = 'Start date',
    endLabel = 'End date',
    min,
    max,
    startId = `${autoId}-start`,
    endId = `${autoId}-end`,
  } = props;

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="space-y-1.5">
        <Label htmlFor={startId}>{startLabel}</Label>
        <DateField
          id={startId}
          value={start}
          min={min}
          max={max}
          calendarButtonLabel={`Open ${startLabel.toLowerCase()} calendar`}
          onChange={(value) => onChange({ start: value, end })}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={endId}>{endLabel}</Label>
        <DateField
          id={endId}
          value={end}
          min={min}
          max={max}
          calendarButtonLabel={`Open ${endLabel.toLowerCase()} calendar`}
          onChange={(value) => onChange({ start, end: value })}
        />
      </div>
    </div>
  );
}

import { useId, useRef, useState } from 'react';
import { ChoiceOptionsList, type ChoiceListItem } from '@/components/molecules/ChoiceOptionsList';
import { DateRangeFields, dateRangeIssues, type DateRangeFieldsValue } from '@/components/molecules/DateRangeFields';
import { FieldFrame, defineComponent, type ValueIssue } from '@/contract';
import { formatIsoRange } from '@/lib/dateRange';
import { numberShortcutHint } from '@/lib/optionShortcuts';
import {
  DateRangePropsSchema,
  DateRangeValueSchema,
  dateRangeMeta,
  type DateRangeProps,
  type DateRangeValue,
} from './DateRange.schema';

/** Which row holds the answer. */
type Answer = { kind: 'option'; value: string } | { kind: 'custom' } | { kind: 'other' } | null;

function initialState({ value, options, allowCustomRange = true, allowOther = false }: DateRangeProps) {
  const blank = { start: '', end: '' };
  const preset = value?.option ? options.find((option) => option.value === value.option) : undefined;
  if (preset) return { answer: { kind: 'option', value: preset.value } as Answer, custom: blank, other: '' };
  if (allowOther && value?.other) return { answer: { kind: 'other' } as Answer, custom: blank, other: value.other };
  const custom = { start: value?.start ?? '', end: value?.end ?? '' };
  const hasCustom = allowCustomRange && Boolean(custom.start || custom.end);
  return { answer: hasCustom ? ({ kind: 'custom' } as Answer) : null, custom, other: '' };
}

/** Pick a period: one of the presets, a custom start and end date, or a period described in words. */
export const DateRange = defineComponent({
  name: 'DateRange',
  tier: 'organism',
  category: 'field',
  propsSchema: DateRangePropsSchema,
  valueSchema: DateRangeValueSchema,
  meta: dateRangeMeta,
  isEmpty: (value) => !value.other?.trim() && (!value.start || !value.end),
  validateValue: (value, props): ValueIssue[] => {
    if (value.other !== undefined) return [];
    if (value.option !== undefined) {
      return props.options.some((option) => option.value === value.option)
        ? []
        : [{ path: '/option', message: 'Not one of the options.' }];
    }
    return dateRangeIssues(value, props);
  },
  render: function DateRangeView({ props, ctx }) {
    const {
      label,
      description,
      required,
      disabled,
      readOnly,
      options,
      allowCustomRange = true,
      customLabel = 'Custom range',
      startLabel,
      endLabel,
      allowOther = false,
      otherLabel = 'Other',
      otherPlaceholder = 'Other',
      min,
      max,
      showShortcuts = true,
    } = props;
    const id = useId();
    const [initial] = useState(() => initialState(props));
    const [answer, setAnswer] = useState<Answer>(initial.answer);
    const [custom, setCustom] = useState<DateRangeFieldsValue>(initial.custom);
    const [customOpen, setCustomOpen] = useState(initial.answer?.kind === 'custom');
    const [other, setOther] = useState(initial.other);

    const customInvalid = useRef(false);

    const customFields = ctx.child<DateRangeFieldsValue>('custom', (dates, event) => {
      setCustom(dates);
      setAnswer({ kind: 'custom' });
      customInvalid.current = !event.valid;
      ctx.emit(dates, event.trigger, event.issues);
    });

    const items: ChoiceListItem[] = options.map((preset, index) => ({
      kind: 'preset',
      id: preset.value,
      label: preset.label,
      description: preset.description ?? formatIsoRange(preset.start, preset.end),
      disabled: preset.disabled,
      shortcut: showShortcuts ? index + 1 : undefined,
      selected: answer?.kind === 'option' && answer.value === preset.value,
      onSelect: () => {
        setAnswer({ kind: 'option', value: preset.value });
        setCustomOpen(false);
        ctx.emit({ start: preset.start, end: preset.end, option: preset.value }, 'commit');
      },
    }));

    const panelId = `${id}-custom`;
    if (allowCustomRange) {
      items.push({
        kind: 'expandable',
        id: 'custom',
        label: customLabel,
        hint:
          answer?.kind === 'custom' && !customOpen && custom.start && custom.end
            ? formatIsoRange(custom.start, custom.end)
            : undefined,
        shortcut: showShortcuts ? options.length + 1 : undefined,
        expanded: customOpen,
        panelId,
        onToggle: () => {
          if (readOnly) return;
          const opening = !customOpen;
          setCustomOpen(opening);
          // Opening the custom row makes it the answer, even before both dates are filled.
          if (opening && answer?.kind !== 'custom') {
            setAnswer({ kind: 'custom' });
            ctx.emit(custom, 'input');
          } else if (!opening && customInvalid.current) {
            // Closing drops a half-typed date, so judge the range again without it.
            customInvalid.current = false;
            ctx.emit(custom, 'input');
          }
        },
      });
    }

    if (allowOther) {
      items.push({
        kind: 'text',
        id: 'other',
        label: otherLabel,
        placeholder: otherPlaceholder,
        shortcut: showShortcuts ? options.length + (allowCustomRange ? 2 : 1) : undefined,
        value: other,
        selected: answer?.kind === 'other' && other.trim() !== '',
        onChange: (text) => {
          setOther(text);
          setAnswer({ kind: 'other' });
          const value: DateRangeValue = { start: '', end: '' };
          if (text.trim()) value.other = text;
          ctx.emit(value, 'input');
        },
        onCommit: (text) => ctx.emit({ start: '', end: '', other: text }, 'commit'),
      });
    }

    const describedBy =
      [description && `${id}-description`, showShortcuts && `${id}-shortcuts`].filter(Boolean).join(' ') || undefined;

    return (
      <FieldFrame
        variant="question"
        label={label}
        description={description}
        required={required}
        labelId={`${id}-label`}
        descriptionId={`${id}-description`}
      >
        {showShortcuts && (
          <p id={`${id}-shortcuts`} className="sr-only">
            {numberShortcutHint}
          </p>
        )}
        <ChoiceOptionsList
          selectable
          subdued
          numberShortcuts={showShortcuts}
          items={items}
          labelledBy={label ? `${id}-label` : undefined}
          describedBy={describedBy}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
        />
        {allowCustomRange && customOpen && (
          // Below the whole list (after "Other"), 16px under the last row, as in the Figma custom-range state.
          <div id={panelId} className="pt-1">
            <DateRangeFields
              {...customFields}
              value={custom}
              startLabel={startLabel}
              endLabel={endLabel}
              min={min}
              max={max}
              required={required}
              disabled={disabled}
              readOnly={readOnly}
            />
          </div>
        )}
      </FieldFrame>
    );
  },
});

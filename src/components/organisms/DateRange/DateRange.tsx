import { useId, useState } from 'react';
import { ChoiceOptionsList, type ChoiceListItem } from '@/components/molecules/ChoiceOptionsList';
import { DateRangeFields, dateRangeIssues, type DateRangeFieldsValue } from '@/components/molecules/DateRangeFields';
import { FieldFrame, defineComponent, type ValueIssue } from '@/contract';
import { formatIsoRange } from '@/lib/dateRange';
import { numberShortcutHint } from '@/lib/optionShortcuts';
import { DateRangePropsSchema, DateRangeValueSchema, dateRangeMeta, type DateRangeProps } from './DateRange.schema';

function initialState({ value, options, allowCustomRange = true }: DateRangeProps) {
  const preset = value?.option ? options.find((option) => option.value === value.option) : undefined;
  if (preset) return { option: preset.value, custom: { start: '', end: '' }, customOpen: false };
  const custom = { start: value?.start ?? '', end: value?.end ?? '' };
  return { option: undefined, custom, customOpen: allowCustomRange && Boolean(custom.start || custom.end) };
}

/** Pick a period: one of the presets, or a custom start and end date. */
export const DateRange = defineComponent({
  name: 'DateRange',
  tier: 'organism',
  category: 'field',
  propsSchema: DateRangePropsSchema,
  valueSchema: DateRangeValueSchema,
  meta: dateRangeMeta,
  isEmpty: (value) => !value.start || !value.end,
  validateValue: (value, props): ValueIssue[] => {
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
      min,
      max,
      showShortcuts = true,
    } = props;
    const id = useId();
    const [initial] = useState(() => initialState(props));
    const [option, setOption] = useState<string | undefined>(initial.option);
    const [custom, setCustom] = useState<DateRangeFieldsValue>(initial.custom);
    const [customOpen, setCustomOpen] = useState(initial.customOpen);

    const customFields = ctx.child<DateRangeFieldsValue>('custom', (dates, event) => {
      setCustom(dates);
      setOption(undefined);
      ctx.emit(dates, event.trigger);
    });

    const items: ChoiceListItem[] = options.map((preset, index) => ({
      kind: 'preset',
      id: preset.value,
      label: preset.label,
      hint: preset.description ?? formatIsoRange(preset.start, preset.end),
      disabled: preset.disabled,
      shortcut: showShortcuts ? index + 1 : undefined,
      selected: option === preset.value,
      onSelect: () => {
        setOption(preset.value);
        setCustomOpen(false);
        ctx.emit({ start: preset.start, end: preset.end, option: preset.value }, 'commit');
      },
    }));

    if (allowCustomRange) {
      items.push({
        kind: 'expandable',
        id: 'custom',
        label: customLabel,
        hint: option === undefined && custom.start && custom.end ? formatIsoRange(custom.start, custom.end) : undefined,
        shortcut: showShortcuts ? options.length + 1 : undefined,
        expanded: customOpen,
        panelId: `${id}-custom`,
        onToggle: () => {
          if (readOnly) return;
          const opening = !customOpen;
          setCustomOpen(opening);
          // Opening the custom row makes it the answer, even before both dates are filled.
          if (opening && option !== undefined) {
            setOption(undefined);
            ctx.emit(custom, 'input');
          }
        },
        panel: (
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
        ),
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
          numberShortcuts={showShortcuts}
          items={items}
          labelledBy={label ? `${id}-label` : undefined}
          describedBy={describedBy}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
        />
      </FieldFrame>
    );
  },
});

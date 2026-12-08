import { useEffect, useId, useRef, useState } from 'react';
import { Button } from '@/primitives/button';
import { ChoiceOptionsList } from '@/chat-session/molecules/ChoiceOptionsList';
import { BlockPrompt } from '@/chat-session/molecules/BlockPrompt';
import { DateRangeFields } from '@/chat-session/molecules/DateRangeFields';
import { selectOptionByNumber, numberShortcutHint } from '@/chat-session/_internal/optionShortcuts';
import { useChatBlockDiagnostics } from '@/chat-session/protocol/ChatBlockDiagnosticsContext';
import { validateChatProps } from '@/chat-session/protocol/validateChatProps';
import { validateDateRange } from '@/chat-session/protocol/dateRangeValidation';
import { DateRangePickerLlmPropsSchema, type DateRangePickerProps } from './DateRangePicker.schema';

export function DateRangePicker({
  title,
  presets,
  allowCustomRange = true,
  customRange,
  other,
  showShortcuts = true,
  onAnswer,
  onOther,
}: DateRangePickerProps) {
  const diagnostics = useChatBlockDiagnostics();
  validateChatProps(
    DateRangePickerLlmPropsSchema,
    { title, presets, allowCustomRange, customRange, other, showShortcuts },
    'DateRangePicker',
    DateRangePickerLlmPropsSchema,
    diagnostics,
  );

  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [customOpen, setCustomOpen] = useState(false);
  const [dates, setDates] = useState({
    start: customRange?.initialStart ?? '',
    end: customRange?.initialEnd ?? '',
  });
  const [error, setError] = useState('');

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (formRef.current) selectOptionByNumber(event, formRef.current);
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  function submitOther(answer: string) {
    const preset = presets.find((p) => p.label.toLowerCase() === answer.toLowerCase());
    if (preset) onAnswer(preset.start, preset.end);
    else onOther?.(answer);
  }

  const headerAction = showShortcuts ? (
    <span className="text-p-xs text-muted-foreground">{numberShortcutHint}</span>
  ) : null;

  return (
    <form
      ref={formRef}
      aria-label={title}
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        if (!customOpen) return;
        const result = validateDateRange(dates.start, dates.end);
        if (!result.ok) setError(result.message);
        else onAnswer(dates.start, dates.end);
      }}
    >
      <BlockPrompt title={title}>
        {headerAction}
        <ChoiceOptionsList
          items={[
            ...presets.map((preset, index) => ({
              kind: 'preset' as const,
              id: preset.id,
              shortcut: index + 1,
              label: preset.label,
              description: preset.description ?? `${preset.start} – ${preset.end}`,
              onSelect: () => onAnswer(preset.start, preset.end),
            })),
            ...(allowCustomRange
              ? [
                  {
                    kind: 'expandable' as const,
                    id: 'custom',
                    shortcut: presets.length + 1,
                    label: 'Custom range',
                    expanded: customOpen,
                    panelId: `${id}-custom`,
                    onToggle: () => {
                      setCustomOpen(!customOpen);
                      setError('');
                    },
                    panel: (
                      <>
                        <DateRangeFields
                          start={dates.start}
                          end={dates.end}
                          startLabel={customRange?.startLabel}
                          endLabel={customRange?.endLabel}
                          min={customRange?.min}
                          max={customRange?.max}
                          onChange={setDates}
                        />
                        <div className="flex justify-end">
                          <Button type="submit" variant="primary">
                            Use date range
                          </Button>
                        </div>
                      </>
                    ),
                  },
                ]
              : []),
            ...(other
              ? [
                  {
                    kind: 'text' as const,
                    id: 'other',
                    shortcut: presets.length + (allowCustomRange ? 2 : 1),
                    label: other.label ?? 'Other',
                    placeholder: other.placeholder,
                    onSubmit: submitOther,
                  },
                ]
              : []),
          ]}
          error={error ? <p className="text-p-sm text-danger-600">{error}</p> : undefined}
          composeFieldset={false}
        />
      </BlockPrompt>
    </form>
  );
}

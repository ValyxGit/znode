import { useId, useState } from 'react';
import { ChoiceOptionsList } from '@/chat-session/molecules/ChoiceOptionsList';
import { BlockPrompt } from '@/chat-session/molecules/BlockPrompt';
import { buildChoiceListItems, type SerializableChoiceItem } from '@/chat-session/molecules/buildChoiceListItems';
import { useChatBlockDiagnostics } from '@/chat-session/protocol/ChatBlockDiagnosticsContext';
import { validateChatProps } from '@/chat-session/protocol/validateChatProps';
import { ChoiceListLlmPropsSchema, type ChoiceListProps } from './ChoiceList.schema';

export function ChoiceList({ title, options, other, onAnswer }: ChoiceListProps) {
  const diagnostics = useChatBlockDiagnostics();
  validateChatProps(ChoiceListLlmPropsSchema, { title, options, other }, 'ChoiceList', undefined, diagnostics);
  const id = useId();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [dates, setDates] = useState({ start: '', end: '' });
  const [error, setError] = useState('');

  const specs: SerializableChoiceItem[] = options.map((option) => {
    if (option.kind === 'expandable' && option.panel === 'dateRange') {
      const dr = option.dateRange ?? {};
      return {
        kind: 'expandable' as const,
        id: option.id,
        label: option.label,
        panel: 'dateRange' as const,
        dateRange: {
          initialStart: dr.initialStart,
          initialEnd: dr.initialEnd,
          startLabel: dr.startLabel,
          endLabel: dr.endLabel,
          min: dr.min,
          max: dr.max,
        },
      };
    }
    if (option.kind === 'preset') return option;
    return {
      kind: 'expandable' as const,
      id: option.id,
      label: option.label,
      panel: 'dateRange' as const,
    };
  });

  const items = buildChoiceListItems(specs, {
    idPrefix: id,
    expandedId,
    setExpandedId,
    dateState: dates,
    setDateState: setDates,
    onAnswer,
    setError,
  });

  if (other) {
    items.push({
      kind: 'text',
      id: 'other',
      shortcut: items.length + 1,
      label: other.label ?? 'Other answer',
      placeholder: other.placeholder,
      onSubmit: (value) => onAnswer(value),
    });
  }

  return (
    <BlockPrompt title={title}>
      <ChoiceOptionsList items={items} labelledBy={undefined} error={error} composeFieldset={false} />
    </BlockPrompt>
  );
}

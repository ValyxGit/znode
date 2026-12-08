import type { Static } from '@sinclair/typebox';
import { DateRangeFields } from '@/chat-session/molecules/DateRangeFields';
import type { ChoiceListItem } from '@/chat-session/molecules/ChoiceOptionsList';
import { Button } from '@/primitives/button';
import type { SerializableChoiceItemSchema } from '@/chat-session/protocol/schemas/common';
import { validateDateRange } from '@/chat-session/protocol/dateRangeValidation';

export type SerializableChoiceItem = Static<typeof SerializableChoiceItemSchema>;

type BuildContext = {
  idPrefix: string;
  expandedId: string | null;
  setExpandedId: (id: string | null) => void;
  dateState: { start: string; end: string };
  setDateState: (next: { start: string; end: string }) => void;
  onAnswer: (value: string) => void;
  setError: (message: string) => void;
};

export function buildChoiceListItems(specs: SerializableChoiceItem[], ctx: BuildContext): ChoiceListItem[] {
  return specs.map((spec, index) => {
    const shortcut = spec.shortcut ?? index + 1;
    if (spec.kind === 'preset') {
      return {
        kind: 'preset',
        id: spec.id,
        shortcut,
        label: spec.label,
        description: spec.description,
        onSelect: () => ctx.onAnswer(spec.value),
      };
    }
    if (spec.kind === 'text') {
      return {
        kind: 'text',
        id: spec.id,
        shortcut,
        label: spec.label,
        placeholder: spec.placeholder,
        showDivider: spec.showDivider,
        onSubmit: (value) => ctx.onAnswer(value),
      };
    }
    const panelId = `${ctx.idPrefix}-${spec.id}`;
    const dr = spec.dateRange ?? {};
    return {
      kind: 'expandable',
      id: spec.id,
      shortcut,
      label: spec.label,
      expanded: ctx.expandedId === spec.id,
      panelId,
      onToggle: () => {
        ctx.setExpandedId(ctx.expandedId === spec.id ? null : spec.id);
        ctx.setError('');
      },
      panel: (
        <>
          <DateRangeFields
            start={ctx.dateState.start}
            end={ctx.dateState.end}
            startLabel={dr.startLabel}
            endLabel={dr.endLabel}
            min={dr.min}
            max={dr.max}
            onChange={ctx.setDateState}
          />
          <div className="flex justify-end">
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => {
                const result = validateDateRange(ctx.dateState.start, ctx.dateState.end);
                if (!result.ok) {
                  ctx.setError(result.message);
                  return;
                }
                ctx.onAnswer(`${ctx.dateState.start} to ${ctx.dateState.end}`);
              }}
            >
              Continue
            </Button>
          </div>
        </>
      ),
    };
  });
}

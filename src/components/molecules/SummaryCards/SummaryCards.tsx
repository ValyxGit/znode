import { useId } from 'react';
import { ButtonBase } from '@/components/atoms/Button/ButtonBase';
import { FieldFrame, defineComponent } from '@/contract';
import {
  SummaryCardsPropsSchema,
  SummaryCardsValueSchema,
  summaryCardsMeta,
  type SummaryCard,
} from './SummaryCards.schema';

/**
 * Figma "Ledger review" (17336:11245): 12px-radius cards on a two-column grid 12px apart. Each has a neutral-50
 * header (14/20 heading, 13/18 muted line), a divider, then 13/18 lines on a 144px label column, 8px apart.
 */
function Card({ card, disabled, onOpen }: { card: SummaryCard; disabled?: boolean; onOpen: (value: string) => void }) {
  const id = useId();
  return (
    <section
      aria-labelledby={id}
      className="flex min-w-0 flex-col overflow-clip rounded-tile border border-border bg-background"
    >
      <div className="flex flex-col gap-1 border-b border-border bg-neutral-50 p-3 dark:bg-muted">
        <h3 id={id} className="text-p-sm font-medium break-words text-foreground">
          {card.label}
        </h3>
        {card.description && (
          <p className="text-[13px] leading-[18px] break-words text-muted-foreground">{card.description}</p>
        )}
      </div>
      <div className="flex flex-col items-start gap-2 p-3">
        <dl className="grid w-full grid-cols-[minmax(0,144px)_minmax(0,1fr)] gap-x-2 gap-y-2 text-[13px] leading-[18px]">
          {card.lines.map((item, index) => (
            <div className="contents" key={`${item.label}-${index}`}>
              <dt className="break-words text-muted-foreground">{item.label}</dt>
              <dd className="break-words text-foreground tabular-nums">{item.value}</dd>
            </div>
          ))}
        </dl>
        {card.actionLabel && (
          <ButtonBase
            variant="secondary"
            size="sm"
            className="rounded-chip px-[22px] text-l-sm font-medium"
            disabled={disabled}
            onClick={() => onOpen(card.value)}
          >
            {card.actionLabel}
          </ButtonBase>
        )}
      </div>
    </section>
  );
}

export const SummaryCards = defineComponent({
  name: 'SummaryCards',
  tier: 'molecule',
  category: 'field',
  propsSchema: SummaryCardsPropsSchema,
  valueSchema: SummaryCardsValueSchema,
  meta: summaryCardsMeta,
  render: function SummaryCardsView({ props, ctx }) {
    const { label, description, required, disabled, cards } = props;
    const labelId = useId();
    const descriptionId = useId();
    // Opening a reading doesn't change an answer, so it works in a read-only card too.
    const open = (value: string) => ctx.emit(value, 'commit');

    return (
      <FieldFrame
        variant="question"
        label={label}
        description={description}
        required={required}
        labelId={labelId}
        descriptionId={descriptionId}
      >
        <div
          role="group"
          aria-labelledby={label ? labelId : undefined}
          aria-describedby={description ? descriptionId : undefined}
          className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,280px),1fr))] gap-3"
        >
          {cards.map((card) => (
            <Card key={card.value} card={card} disabled={disabled} onOpen={open} />
          ))}
        </div>
      </FieldFrame>
    );
  },
});

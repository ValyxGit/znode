import { useId } from 'react';
import { ButtonBase } from '@/components/atoms/Button/ButtonBase';
import { defineComponent } from '@/contract';
import {
  BalanceBreakdownPropsSchema,
  BalanceBreakdownValueSchema,
  balanceBreakdownMeta,
} from './BalanceBreakdown.schema';

/**
 * Figma "Ledger reconciliation / Summary" (17336:11567): a 12px-radius card with a neutral-50 header, 13/18 lines
 * 6px apart (a brand 12/16 count 4px after the label, the amount at the end), and a medium closing line under a divider.
 */
export const BalanceBreakdown = defineComponent({
  name: 'BalanceBreakdown',
  tier: 'molecule',
  category: 'field',
  propsSchema: BalanceBreakdownPropsSchema,
  valueSchema: BalanceBreakdownValueSchema,
  meta: balanceBreakdownMeta,
  render: function BalanceBreakdownView({ props, ctx }) {
    const { label, description, required, disabled, lines, totalLabel, total } = props;
    const id = useId();

    return (
      <section
        aria-labelledby={`${id}-label`}
        aria-describedby={description ? `${id}-description` : undefined}
        className="flex h-full min-w-0 flex-col overflow-clip rounded-tile border border-border bg-background"
      >
        <div className="flex flex-col gap-1 border-b border-border bg-neutral-50 p-3 dark:bg-muted">
          <h3 id={`${id}-label`} className="text-p-sm font-medium break-words text-foreground">
            {label}
            {required && (
              <span aria-hidden="true" className="ms-0.5 text-danger-600">
                *
              </span>
            )}
          </h3>
          {description && (
            <p id={`${id}-description`} className="text-[13px] leading-[18px] break-words text-muted-foreground">
              {description}
            </p>
          )}
        </div>
        <ul className="flex flex-col gap-1.5 p-3 text-[13px] leading-[18px] text-foreground">
          {lines.map((line) => (
            <li key={line.value} className="flex min-w-0 items-center gap-2">
              <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-1">
                <span className="break-words">{line.label}</span>
                {line.count && (
                  <ButtonBase
                    type="button"
                    variant="link"
                    aria-label={`${line.label}, ${line.count}`}
                    disabled={disabled}
                    onClick={() => ctx.emit(line.value, 'commit')}
                    className="h-4 rounded-chip px-0 text-[12px] leading-4 font-normal active:scale-100"
                  >
                    {line.count}
                  </ButtonBase>
                )}
              </span>
              <span className="shrink-0 text-end whitespace-nowrap">{line.amount}</span>
            </li>
          ))}
        </ul>
        {totalLabel && total !== undefined && (
          <div className="mt-auto flex min-w-0 items-center gap-2 border-t border-border p-3 text-[13px] leading-[18px] font-medium text-foreground">
            <span className="min-w-0 flex-1 break-words">{totalLabel}</span>
            <span className="shrink-0 text-end whitespace-nowrap">{total}</span>
          </div>
        )}
      </section>
    );
  },
});

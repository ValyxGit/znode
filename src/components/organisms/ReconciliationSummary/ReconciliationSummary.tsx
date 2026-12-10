import { HugeiconsIcon } from '@hugeicons/react';
import { Download01Icon } from '@hugeicons-pro/core-stroke-standard';
import { useId } from 'react';
import { ButtonBase } from '@/components/atoms/Button/ButtonBase';
import { BalanceBreakdown } from '@/components/molecules/BalanceBreakdown';
import { DataTable } from '@/components/molecules/DataTable';
import { FieldFrame, defineComponent } from '@/contract';
import {
  ReconciliationSummaryPropsSchema,
  ReconciliationSummaryValueSchema,
  reconciliationSummaryMeta,
} from './ReconciliationSummary.schema';

/**
 * Figma "Ledger reconciliation / Summary" (17336:11553): the ledger cards two to a row 12px apart, the differences
 * table 24px below them, and a neutral-50 closing box (14/20 medium, 12px inset) 12px below that.
 */
export const ReconciliationSummary = defineComponent({
  name: 'ReconciliationSummary',
  tier: 'organism',
  category: 'field',
  propsSchema: ReconciliationSummaryPropsSchema,
  valueSchema: ReconciliationSummaryValueSchema,
  meta: reconciliationSummaryMeta,
  render: function ReconciliationSummaryView({ props, ctx }) {
    const {
      label,
      description,
      required,
      disabled,
      readOnly,
      ledgers,
      differences,
      differenceLabel,
      difference,
      downloadUrl,
      downloadLabel = 'Download report',
    } = props;
    const labelId = useId();
    const descriptionId = useId();
    const table = ctx.child('differences');

    const download = downloadUrl && !disabled && (
      <ButtonBase asChild variant="secondary" size="icon-sm">
        <a href={downloadUrl} download="" aria-label={downloadLabel} title={downloadLabel}>
          <HugeiconsIcon icon={Download01Icon} size={16} aria-hidden="true" />
        </a>
      </ButtonBase>
    );

    return (
      <FieldFrame
        variant="question"
        label={label}
        description={description}
        required={required}
        labelId={labelId}
        descriptionId={descriptionId}
        end={download || undefined}
      >
        <div
          role="group"
          aria-labelledby={label ? labelId : undefined}
          aria-describedby={description ? descriptionId : undefined}
          className="flex min-w-0 flex-col gap-3"
        >
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,280px),1fr))] gap-3">
            {ledgers.map((ledger) => (
              <BalanceBreakdown
                key={ledger.value}
                {...ctx.child<string>(ledger.value, (line) => ctx.emit(`${ledger.value}:${line}`, 'commit'))}
                label={ledger.label}
                description={ledger.description}
                lines={ledger.lines}
                totalLabel={ledger.totalLabel}
                total={ledger.total}
                disabled={disabled}
                readOnly={readOnly}
              />
            ))}
          </div>
          {differences && (
            <div className="mt-3">
              <DataTable {...differences} onError={table.onError} />
            </div>
          )}
          {differenceLabel && difference !== undefined && (
            <div className="flex min-w-0 items-center gap-2 rounded-tile border border-border bg-neutral-50 p-3 text-p-sm font-medium text-foreground dark:bg-muted">
              <span className="min-w-0 flex-1 break-words">{differenceLabel}</span>
              <span className="shrink-0 text-end whitespace-nowrap">{difference}</span>
            </div>
          )}
        </div>
      </FieldFrame>
    );
  },
});

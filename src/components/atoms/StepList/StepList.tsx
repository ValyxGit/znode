import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowDown01Icon, Task01Icon } from '@hugeicons-pro/core-stroke-standard';
import { useId } from 'react';
import { defineComponent } from '@/contract';
import { StepListPropsSchema, stepListMeta, type Step } from './StepList.schema';

/** Design repo "TDS workflow draft": a 24px numbered circle per step, joined by a line down its centre. */
function Steps({ steps, label, labelledBy }: { steps: Step[]; label?: string; labelledBy?: string }) {
  return (
    <ol aria-label={labelledBy ? undefined : label} aria-labelledby={labelledBy} className="text-p-sm">
      {steps.map((step, index) => (
        <li
          key={`${index}-${step.label}`}
          className="relative grid grid-cols-[1.5rem_minmax(0,1fr)] gap-3 pb-3 before:absolute before:start-3 before:top-6 before:bottom-0 before:border-s before:border-border last:pb-0 last:before:hidden"
        >
          <span
            aria-hidden="true"
            className="grid size-6 place-items-center rounded-full border border-border bg-background text-p-xs text-neutral-600 tabular-nums"
          >
            {index + 1}
          </span>
          <div className="min-w-0 pt-0.5 break-words">
            <p className="text-foreground">{step.label}</p>
            {step.description && <p className="mt-0.5 text-p-xs text-muted-foreground">{step.description}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}

export const StepList = defineComponent({
  name: 'StepList',
  tier: 'atom',
  category: 'display',
  propsSchema: StepListPropsSchema,
  meta: stepListMeta,
  render: function StepListView({ props }) {
    const { label, steps, collapsible } = props;
    const id = useId();

    if (collapsible) {
      return (
        <details open className="group rounded-control border border-border text-p-sm">
          <summary className="flex min-h-10 cursor-pointer list-none items-center gap-2.5 rounded-control px-3 py-2 font-medium text-foreground outline-none hover:bg-neutral-50 focus-visible:ring-2 focus-visible:ring-brand-500/40 dark:hover:bg-muted [&::-webkit-details-marker]:hidden">
            <HugeiconsIcon icon={Task01Icon} size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />
            <span id={`${id}-label`} className="min-w-0 flex-1">
              {label ?? `${steps.length} steps`}
            </span>
            <HugeiconsIcon
              icon={ArrowDown01Icon}
              size={16}
              aria-hidden="true"
              className="shrink-0 text-muted-foreground group-open:rotate-180"
            />
          </summary>
          <div className="border-t border-border p-3">
            <Steps steps={steps} labelledBy={`${id}-label`} />
          </div>
        </details>
      );
    }

    return (
      <div className="flex min-w-0 flex-col gap-2">
        {label && (
          <h3 id={`${id}-label`} className="text-p-sm font-medium text-foreground">
            {label}
          </h3>
        )}
        <Steps steps={steps} labelledBy={label ? `${id}-label` : undefined} label="Steps" />
      </div>
    );
  },
});

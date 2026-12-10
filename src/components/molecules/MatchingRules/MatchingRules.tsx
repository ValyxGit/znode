import { HugeiconsIcon } from '@hugeicons/react';
import { Delete02Icon, DragDropVerticalIcon, InformationCircleIcon } from '@hugeicons-pro/core-stroke-standard';
import { useId, useRef, useState, type PointerEvent } from 'react';
import { ButtonBase } from '@/components/atoms/Button/ButtonBase';
import { CheckboxBase } from '@/components/atoms/Checkbox';
import { SelectBase, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/atoms/Select';
import { FieldFrame, defineComponent, type ValueIssue } from '@/contract';
import { cn } from '@/lib/utils';
import {
  MatchingRulesPropsSchema,
  MatchingRulesValueSchema,
  matchingRulesMeta,
  type MatchingRule,
  type MatchingRulesProps,
} from './MatchingRules.schema';

const DEFAULT_MAX = 10;

function nextRuleValue(rules: MatchingRule[]) {
  let n = rules.length + 1;
  while (rules.some((rule) => rule.value === `rule-${n}`)) n++;
  return `rule-${n}`;
}

function initialRules(value: MatchingRule[] | undefined): MatchingRule[] {
  return value?.length ? value : [{ value: 'rule-1', enabled: true, left: '', right: '' }];
}

/** An enabled rule needs a column on both sides. */
function ruleIssues(rules: MatchingRule[], { leftLabel, rightLabel, ruleLabel = 'Rule' }: MatchingRulesProps) {
  const issues: ValueIssue[] = [];
  rules.forEach((rule, index) => {
    if (!rule.enabled) return;
    if (!rule.left) issues.push({ path: `/${index}/left`, message: `${ruleLabel} ${index + 1}: choose ${leftLabel}.` });
    if (!rule.right)
      issues.push({ path: `/${index}/right`, message: `${ruleLabel} ${index + 1}: choose ${rightLabel}.` });
  });
  return issues;
}

type ColumnProps = {
  id: string;
  label: string;
  value: string;
  options: MatchingRulesProps['leftOptions'];
  placeholder: string;
  disabled?: boolean;
  onChange: (value: string) => void;
};

/** Figma: a 14/20 heading 4px above a 36px picker with a 4px radius. */
function ColumnPicker({ id, label, value, options, placeholder, disabled, onChange }: ColumnProps) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <label htmlFor={id} className="text-p-sm text-foreground">
        {label}
      </label>
      <SelectBase value={value} disabled={disabled} onValueChange={onChange}>
        <SelectTrigger id={id} className="h-9 w-full rounded-chip border-border px-[10px]">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value} disabled={option.disabled}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </SelectBase>
    </div>
  );
}

/** Figma "Matching rules / Confirmed": a 13/18 muted heading 4px above the chosen column. */
function ColumnReading({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <span className="text-[13px] leading-[18px] text-muted-foreground">{label}</span>
      <span className="text-p-sm break-words text-foreground">{value || '—'}</span>
    </div>
  );
}

/**
 * Figma "Matching rules" (17336:11345 editable, 17336:11401 confirmed): 12px-radius rule cards 12px apart, each with
 * a neutral-50 header (grip, checkbox, "Rule N", delete), a divider, then the two pickers 16px apart and a coverage line.
 */
export const MatchingRules = defineComponent({
  name: 'MatchingRules',
  tier: 'molecule',
  category: 'field',
  propsSchema: MatchingRulesPropsSchema,
  valueSchema: MatchingRulesValueSchema,
  meta: matchingRulesMeta,
  isEmpty: (rules) => !rules.some((rule) => rule.enabled),
  validateValue: ruleIssues,
  render: function MatchingRulesView({ props, ctx }) {
    const {
      label,
      description,
      required,
      disabled,
      readOnly,
      leftLabel,
      rightLabel,
      leftOptions,
      rightOptions,
      placeholder = 'Select a column',
      ruleLabel = 'Rule',
      addLabel = 'Add rule',
      maxItems = DEFAULT_MAX,
      activeLabel = 'Active',
      inactiveLabel = 'Inactive',
      coverage,
      summary,
    } = props;
    const id = useId();
    const [rules, setRules] = useState(() => initialRules(props.value));
    const [announcement, setAnnouncement] = useState('');
    const [dropTarget, setDropTarget] = useState<string | null>(null);
    const pointer = useRef<{ pointerId: number; startY: number } | null>(null);
    const grips = useRef(new Map<string, HTMLButtonElement>());
    const addButton = useRef<HTMLButtonElement>(null);
    const listRef = useRef<HTMLDivElement>(null);
    const editable = !disabled && !readOnly;

    function update(next: MatchingRule[]) {
      setRules(next);
      ctx.emit(next, 'commit');
    }

    function change(index: number, changes: Partial<MatchingRule>) {
      update(rules.map((rule, i) => (i === index ? { ...rule, ...changes } : rule)));
    }

    function move(index: number, target: number) {
      if (target === index || target < 0 || target >= rules.length) return;
      const next = [...rules];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      update(next);
      setAnnouncement(`${ruleLabel} ${index + 1} moved to position ${target + 1} of ${rules.length}.`);
      requestAnimationFrame(() => grips.current.get(moved.value)?.focus({ preventScroll: true }));
    }

    function remove(index: number) {
      update(rules.filter((_, i) => i !== index));
      setAnnouncement(`${ruleLabel} ${index + 1} deleted.`);
      requestAnimationFrame(() => addButton.current?.focus({ preventScroll: true }));
    }

    function add() {
      update([...rules, { value: nextRuleValue(rules), enabled: true, left: '', right: '' }]);
      setAnnouncement(`${ruleLabel} ${rules.length + 1} added.`);
    }

    function dropIndex(event: PointerEvent<HTMLButtonElement>) {
      const start = pointer.current;
      if (start?.pointerId !== event.pointerId || Math.abs(event.clientY - start.startY) < 6) return -1;
      const card = document
        .elementFromPoint(event.clientX, event.clientY)
        ?.closest<HTMLElement>('[data-matching-rule]');
      if (!card || !listRef.current?.contains(card)) return -1;
      return rules.findIndex((rule) => rule.value === card.dataset.matchingRule);
    }

    function endDrag() {
      pointer.current = null;
      setDropTarget(null);
    }

    return (
      <FieldFrame
        variant="question"
        label={label}
        description={description}
        required={required}
        labelId={`${id}-label`}
        descriptionId={`${id}-description`}
      >
        <div
          role="group"
          aria-labelledby={label ? `${id}-label` : undefined}
          aria-describedby={description ? `${id}-description` : undefined}
          className="flex min-w-0 flex-col gap-3"
        >
          <p className="sr-only" aria-live="polite">
            {announcement}
          </p>
          <div ref={listRef} className="flex min-w-0 flex-col gap-3">
            {rules.map((rule, index) => {
              const name = `${ruleLabel} ${index + 1}`;
              const ruleId = `${id}-${rule.value}`;
              return (
                <section
                  key={rule.value}
                  aria-label={name}
                  data-matching-rule={rule.value}
                  className={cn(
                    'min-w-0 overflow-clip rounded-tile border border-border bg-background',
                    dropTarget === rule.value && 'border-brand-500 ring-1 ring-brand-500',
                  )}
                >
                  <div
                    className={cn(
                      'flex min-w-0 items-center gap-2 border-b border-border bg-neutral-50 px-3 py-2 dark:bg-muted',
                      readOnly && 'min-h-9',
                    )}
                  >
                    {readOnly ? (
                      <>
                        <h3 className="min-w-0 flex-1 text-p-sm font-medium break-words text-foreground">{name}</h3>
                        <span className="shrink-0 text-[13px] leading-[18px] text-muted-foreground">
                          {rule.enabled ? activeLabel : inactiveLabel}
                        </span>
                      </>
                    ) : (
                      <>
                        <ButtonBase
                          ref={(node) => {
                            if (node) grips.current.set(rule.value, node);
                            else grips.current.delete(rule.value);
                          }}
                          type="button"
                          variant="ghost"
                          className="size-6 cursor-grab touch-none rounded-control px-0 text-neutral-600 active:cursor-grabbing"
                          disabled={!editable || rules.length < 2}
                          aria-label={`Reorder ${name}`}
                          aria-keyshortcuts="ArrowUp ArrowDown"
                          title="Drag to reorder, or use the arrow keys"
                          onKeyDown={(event) => {
                            if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
                            event.preventDefault();
                            move(index, index + (event.key === 'ArrowUp' ? -1 : 1));
                          }}
                          onPointerDown={(event) => {
                            if (event.button !== 0 || !event.isPrimary) return;
                            pointer.current = { pointerId: event.pointerId, startY: event.clientY };
                            event.currentTarget.setPointerCapture(event.pointerId);
                          }}
                          onPointerMove={(event) => {
                            if (pointer.current?.pointerId !== event.pointerId) return;
                            const target = dropIndex(event);
                            setDropTarget(target === index || target < 0 ? null : rules[target].value);
                          }}
                          onPointerUp={(event) => {
                            if (pointer.current?.pointerId !== event.pointerId) return;
                            const target = dropIndex(event);
                            if (target >= 0) move(index, target);
                            endDrag();
                          }}
                          onLostPointerCapture={endDrag}
                          onPointerCancel={endDrag}
                        >
                          <HugeiconsIcon icon={DragDropVerticalIcon} size={16} aria-hidden="true" />
                        </ButtonBase>
                        <CheckboxBase
                          id={`${ruleId}-enabled`}
                          checked={rule.enabled}
                          disabled={!editable}
                          onChange={(event) => change(index, { enabled: event.currentTarget.checked })}
                        />
                        <h3 className="min-w-0 flex-1 text-p-sm font-medium break-words text-foreground">
                          <label htmlFor={`${ruleId}-enabled`}>{name}</label>
                        </h3>
                        <ButtonBase
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          className="text-neutral-600"
                          disabled={!editable || rules.length === 1}
                          aria-label={`Delete ${name}`}
                          title={`Delete ${name}`}
                          onClick={() => remove(index)}
                        >
                          <HugeiconsIcon icon={Delete02Icon} size={16} aria-hidden="true" />
                        </ButtonBase>
                      </>
                    )}
                  </div>
                  <div className="flex min-w-0 flex-col gap-2 p-3">
                    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,220px),1fr))] gap-x-4 gap-y-3">
                      {readOnly ? (
                        <>
                          <ColumnReading
                            label={leftLabel}
                            value={leftOptions.find((o) => o.value === rule.left)?.label ?? rule.left}
                          />
                          <ColumnReading
                            label={rightLabel}
                            value={rightOptions.find((o) => o.value === rule.right)?.label ?? rule.right}
                          />
                        </>
                      ) : (
                        <>
                          <ColumnPicker
                            id={`${ruleId}-left`}
                            label={leftLabel}
                            value={rule.left}
                            options={leftOptions}
                            placeholder={placeholder}
                            disabled={disabled}
                            onChange={(left) => change(index, { left })}
                          />
                          <ColumnPicker
                            id={`${ruleId}-right`}
                            label={rightLabel}
                            value={rule.right}
                            options={rightOptions}
                            placeholder={placeholder}
                            disabled={disabled}
                            onChange={(right) => change(index, { right })}
                          />
                        </>
                      )}
                    </div>
                    {coverage?.[rule.value] && (
                      <p className="text-[13px] leading-[18px] text-muted-foreground">{coverage[rule.value]}</p>
                    )}
                  </div>
                </section>
              );
            })}
          </div>
          {(summary || !readOnly) && (
            <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
              {summary && (
                <p className="flex min-w-0 flex-1 items-start gap-1 text-[13px] leading-[18px] text-muted-foreground">
                  <HugeiconsIcon icon={InformationCircleIcon} size={16} aria-hidden="true" className="mt-px shrink-0" />
                  <span className="min-w-0">{summary}</span>
                </p>
              )}
              {!readOnly && (
                <ButtonBase
                  ref={addButton}
                  type="button"
                  variant="secondary"
                  className="ms-auto"
                  disabled={disabled || rules.length >= maxItems}
                  onClick={add}
                >
                  {addLabel}
                </ButtonBase>
              )}
            </div>
          )}
        </div>
      </FieldFrame>
    );
  },
});

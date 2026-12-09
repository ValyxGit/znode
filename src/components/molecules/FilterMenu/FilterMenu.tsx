import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowDown01Icon, FilterIcon } from '@hugeicons-pro/core-stroke-standard';
import { useId, useState } from 'react';
import { ButtonBase } from '@/components/atoms/Button';
import { CheckboxBase } from '@/components/atoms/Checkbox';
import { InputBase } from '@/components/atoms/Input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/atoms/Popover';
import { defineComponent } from '@/contract';
import { cn } from '@/lib/utils';
import { FilterMenuPropsSchema, FilterMenuValueSchema, filterMenuMeta } from './FilterMenu.schema';

const rowClass =
  'flex h-9 cursor-pointer items-center gap-2 rounded-control px-2 text-p-sm font-normal text-foreground hover:bg-neutral-50 dark:hover:bg-muted';

/** Pick values in a popover and Apply them. Checking a box only stages it; Apply emits a commit. Never submits. */
export const FilterMenu = defineComponent({
  name: 'FilterMenu',
  tier: 'molecule',
  category: 'field',
  propsSchema: FilterMenuPropsSchema,
  valueSchema: FilterMenuValueSchema,
  meta: filterMenuMeta,
  render: function FilterMenuView({ props, ctx }) {
    const {
      label,
      options,
      disabled,
      readOnly,
      trigger = 'button',
      allLabel = 'All',
      searchPlaceholder = 'Search',
      allowSearch = true,
      applyLabel = 'Apply',
    } = props;
    const id = useId();
    const all = options.map((option) => option.value);
    const [applied, setApplied] = useState<string[]>(() =>
      props.value ? all.filter((value) => props.value?.includes(value)) : all,
    );
    const [staged, setStaged] = useState<string[]>(applied);
    const [query, setQuery] = useState('');
    const [open, setOpen] = useState(false);

    const isAll = applied.length === all.length;
    const summary = isAll
      ? allLabel
      : applied.length === 1
        ? (options.find((option) => option.value === applied[0])?.label ?? '')
        : `${applied.length} selected`;
    const visible = options.filter((option) => option.label.toLowerCase().includes(query.trim().toLowerCase()));
    const stagedAll = staged.length === all.length;

    function openChange(next: boolean) {
      // Opening restores the last applied choice and clears the search (Figma annotation).
      if (next) {
        setStaged(applied);
        setQuery('');
      }
      setOpen(next);
    }

    function apply() {
      if (readOnly || staged.length === 0) return;
      const next = all.filter((value) => staged.includes(value));
      setApplied(next);
      setOpen(false);
      ctx.emit(next, 'commit');
    }

    return (
      <Popover open={open} onOpenChange={openChange}>
        <PopoverTrigger asChild>
          {trigger === 'icon' ? (
            <button
              type="button"
              disabled={disabled}
              aria-label={`Filter ${label}: ${summary}`}
              className={cn(
                'relative -my-1 inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-chip outline-none hover:bg-neutral-100 focus-visible:ring-2 focus-visible:ring-brand-500/40 disabled:pointer-events-none disabled:opacity-50 dark:hover:bg-muted',
                isAll ? 'text-muted-foreground' : 'text-brand-500',
              )}
            >
              <HugeiconsIcon icon={FilterIcon} size={14} aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              disabled={disabled}
              aria-label={`${label}: ${summary}`}
              className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-chip border border-border bg-background ps-3 pe-2 text-l-compact font-medium text-neutral-700 outline-none hover:bg-neutral-50 focus-visible:border-brand-500 focus-visible:ring-2 focus-visible:ring-brand-500/20 disabled:pointer-events-none disabled:opacity-50 dark:text-foreground dark:hover:bg-muted"
            >
              <span className="truncate">{summary}</span>
              <HugeiconsIcon icon={ArrowDown01Icon} size={12} aria-hidden="true" className="shrink-0" />
            </button>
          )}
        </PopoverTrigger>
        {/* Figma "Filter popover / Multi-select": 256px, 8px inset, 32px search, 36px rows, divider, Apply. */}
        <PopoverContent
          align="start"
          aria-label={`Filter ${label}`}
          className="w-64 rounded-control border-border p-2 shadow-card"
        >
          <div>
            {allowSearch && (
              <InputBase
                className="h-8"
                value={query}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                onChange={(event) => setQuery(event.currentTarget.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') apply();
                }}
              />
            )}
            <div id={`${id}-options`} className="max-h-60 overflow-y-auto py-1.5">
              {!query.trim() && options.length > 1 && (
                <label className={rowClass}>
                  <CheckboxBase
                    ref={(node) => {
                      if (node) node.indeterminate = staged.length > 0 && !stagedAll;
                    }}
                    checked={stagedAll}
                    disabled={disabled}
                    aria-readonly={readOnly || undefined}
                    onChange={(event) => !readOnly && setStaged(event.currentTarget.checked ? all : [])}
                  />
                  {allLabel}
                </label>
              )}
              {visible.map((option) => (
                <label key={option.value} className={cn(rowClass, option.disabled && 'cursor-not-allowed opacity-50')}>
                  <CheckboxBase
                    checked={staged.includes(option.value)}
                    disabled={disabled || option.disabled}
                    aria-readonly={readOnly || undefined}
                    onChange={(event) => {
                      if (readOnly) return;
                      const checked = event.currentTarget.checked;
                      setStaged((current) =>
                        checked ? [...current, option.value] : current.filter((value) => value !== option.value),
                      );
                    }}
                  />
                  <span className="min-w-0 truncate">{option.label}</span>
                </label>
              ))}
              {visible.length === 0 && <p className="px-2 py-2 text-p-xs text-muted-foreground">No matches</p>}
            </div>
            <div className="flex justify-end border-t border-border pt-2">
              <ButtonBase
                type="button"
                variant="primary"
                disabled={disabled || readOnly || staged.length === 0}
                onClick={apply}
              >
                {applyLabel}
              </ButtonBase>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    );
  },
});

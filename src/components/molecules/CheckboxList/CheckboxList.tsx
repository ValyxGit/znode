import { HugeiconsIcon } from '@hugeicons/react';
import { Search01Icon } from '@hugeicons-pro/core-stroke-standard';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { CheckboxBase } from '@/components/atoms/Checkbox';
import { InputBase } from '@/components/atoms/Input';
import { FieldFrame, defineComponent } from '@/contract';
import { cn } from '@/lib/utils';
import { CheckboxListPropsSchema, CheckboxListValueSchema, checkboxListMeta } from './CheckboxList.schema';

const rowClass = 'flex min-h-8 cursor-pointer items-center gap-2 rounded-control px-2 text-p-sm hover:bg-muted';

export const CheckboxList = defineComponent({
  name: 'CheckboxList',
  tier: 'molecule',
  category: 'field',
  propsSchema: CheckboxListPropsSchema,
  valueSchema: CheckboxListValueSchema,
  meta: checkboxListMeta,
  render: function CheckboxListView({ props, ctx }) {
    const {
      label,
      description,
      required,
      disabled,
      readOnly,
      options,
      searchable,
      searchPlaceholder = 'Search…',
      emptyMessage = 'No matches.',
      allowSelectAll,
      selectAllLabel = 'Select all',
    } = props;
    const id = useId();
    const [selected, setSelected] = useState(
      () => new Set((props.value ?? []).filter((v) => options.some((o) => o.value === v))),
    );
    const [query, setQuery] = useState('');

    const visible = useMemo(() => {
      const q = query.trim().toLowerCase();
      return q ? options.filter((option) => option.label.toLowerCase().includes(q)) : options;
    }, [options, query]);
    const selectable = visible.filter((option) => !option.disabled);
    const visibleSelected = selectable.filter((option) => selected.has(option.value)).length;
    const allSelected = selectable.length > 0 && visibleSelected === selectable.length;

    const selectAllRef = useRef<HTMLInputElement>(null);
    useEffect(() => {
      if (selectAllRef.current) selectAllRef.current.indeterminate = visibleSelected > 0 && !allSelected;
    }, [visibleSelected, allSelected]);

    function update(next: Set<string>) {
      if (readOnly) return;
      setSelected(next);
      ctx.emit(
        options.filter((option) => next.has(option.value)).map((option) => option.value),
        'commit',
      );
    }

    function toggle(value: string, checked: boolean) {
      const next = new Set(selected);
      if (checked) next.add(value);
      else next.delete(value);
      update(next);
    }

    function toggleAll(checked: boolean) {
      const next = new Set(selected);
      for (const option of selectable) {
        if (checked) next.add(option.value);
        else next.delete(option.value);
      }
      update(next);
    }

    return (
      <FieldFrame
        label={label}
        description={description}
        required={required}
        labelId={`${id}-label`}
        descriptionId={`${id}-description`}
      >
        {searchable && (
          <div className="relative">
            <HugeiconsIcon
              icon={Search01Icon}
              size={16}
              aria-hidden="true"
              className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <InputBase
              type="search"
              aria-label={label ? `Search ${label}` : 'Search options'}
              className="h-8 ps-9"
              value={query}
              placeholder={searchPlaceholder}
              disabled={disabled}
              onChange={(event) => setQuery(event.currentTarget.value)}
            />
          </div>
        )}
        <div
          role="group"
          aria-labelledby={label ? `${id}-label` : undefined}
          aria-describedby={description ? `${id}-description` : undefined}
          className="max-h-60 space-y-0.5 overflow-y-auto"
        >
          {allowSelectAll && selectable.length > 1 && (
            <label className={cn(rowClass, 'font-medium', disabled && 'cursor-not-allowed opacity-50')}>
              <CheckboxBase
                ref={selectAllRef}
                checked={allSelected}
                disabled={disabled}
                onChange={(event) => toggleAll(event.currentTarget.checked)}
              />
              {selectAllLabel}
            </label>
          )}
          {visible.map((option) => (
            <label
              key={option.value}
              className={cn(rowClass, (disabled || option.disabled) && 'cursor-not-allowed opacity-50')}
            >
              <CheckboxBase
                checked={selected.has(option.value)}
                disabled={disabled || option.disabled}
                onChange={(event) => toggle(option.value, event.currentTarget.checked)}
              />
              <span className="min-w-0">
                <span className="block text-foreground">{option.label}</span>
                {option.description && (
                  <span className="block text-p-xs text-muted-foreground">{option.description}</span>
                )}
              </span>
            </label>
          ))}
          {visible.length === 0 && <p className="px-2 py-1.5 text-p-sm text-muted-foreground">{emptyMessage}</p>}
        </div>
      </FieldFrame>
    );
  },
});

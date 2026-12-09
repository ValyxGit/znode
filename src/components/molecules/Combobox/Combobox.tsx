/* eslint-disable jsx-a11y/role-has-required-aria-props -- Radix adds aria-controls to the trigger */
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowDown01Icon, Cancel01Icon, Tick01Icon } from '@hugeicons-pro/core-stroke-standard';
import { useId, useState } from 'react';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/atoms/Command';
import { Popover, PopoverAnchor, PopoverContent, PopoverTrigger } from '@/components/atoms/Popover';
import { FieldFrame, defineComponent } from '@/contract';
import { cn } from '@/lib/utils';
import { ComboboxPropsSchema, ComboboxValueSchema, comboboxMeta } from './Combobox.schema';

export const Combobox = defineComponent({
  name: 'Combobox',
  tier: 'molecule',
  category: 'field',
  propsSchema: ComboboxPropsSchema,
  valueSchema: ComboboxValueSchema,
  meta: comboboxMeta,
  render: function ComboboxView({ props, ctx }) {
    const {
      label,
      description,
      required,
      disabled,
      readOnly,
      options,
      placeholder = 'Search and select…',
      searchPlaceholder = 'Search…',
      emptyMessage = 'No matches.',
    } = props;
    const id = useId();
    const [open, setOpen] = useState(false);
    const [value, setValue] = useState(() =>
      (props.value ?? []).filter((v) => options.some((option) => option.value === v)),
    );
    const interactive = !disabled && !readOnly;

    function update(next: string[]) {
      setValue(next);
      ctx.emit(next, 'commit');
    }

    return (
      <FieldFrame
        label={label}
        description={description}
        required={required}
        htmlFor={id}
        descriptionId={`${id}-description`}
      >
        <Popover open={interactive && open} onOpenChange={setOpen}>
          <PopoverAnchor asChild>
            <div
              className={cn(
                'flex min-h-8 w-full flex-wrap items-center gap-1 rounded-control border bg-background px-1.5 py-1 transition-colors',
                open ? 'border-brand-500 ring-1 ring-brand-500' : 'border-neutral-200 dark:border-border',
                disabled && 'opacity-50',
              )}
            >
              {value.map((v) => {
                const option = options.find((o) => o.value === v);
                return (
                  <span
                    key={v}
                    className="inline-flex items-center gap-1 rounded-chip border border-neutral-200 bg-neutral-100 py-0.5 ps-1.5 pe-1 text-p-sm text-neutral-700"
                  >
                    {option?.label ?? v}
                    {interactive && (
                      <button
                        type="button"
                        aria-label={`Remove ${option?.label ?? v}`}
                        className="rounded-chip p-0.5 text-neutral-600 hover:text-neutral-800 focus-visible:outline-2 focus-visible:outline-brand-500"
                        onClick={() => update(value.filter((x) => x !== v))}
                      >
                        <HugeiconsIcon icon={Cancel01Icon} size={12} aria-hidden="true" />
                      </button>
                    )}
                  </span>
                );
              })}
              <PopoverTrigger asChild>
                <button
                  id={id}
                  type="button"
                  role="combobox"
                  aria-expanded={interactive && open}
                  aria-readonly={readOnly || undefined}
                  aria-describedby={description ? `${id}-description` : undefined}
                  disabled={disabled}
                  className="flex min-h-6 min-w-24 flex-1 items-center justify-between gap-2 rounded-chip px-1 text-left text-p-sm focus-visible:outline-2 focus-visible:outline-brand-500 disabled:cursor-not-allowed"
                >
                  <span className={cn('truncate', value.length ? 'text-muted-foreground' : 'text-neutral-500')}>
                    {value.length ? (readOnly ? '' : 'Add…') : placeholder}
                  </span>
                  <HugeiconsIcon
                    icon={ArrowDown01Icon}
                    size={16}
                    aria-hidden="true"
                    className={cn('shrink-0 text-neutral-600 transition-transform', open && 'rotate-180')}
                  />
                </button>
              </PopoverTrigger>
            </div>
          </PopoverAnchor>
          <PopoverContent
            aria-label={label ?? 'Options'}
            className="rounded-card border border-neutral-200 p-0 shadow-card"
            align="start"
            style={{ width: 'var(--radix-popover-trigger-width)' }}
          >
            <Command>
              <CommandInput placeholder={searchPlaceholder} className="h-8 text-p-sm" />
              <CommandList aria-label={label ?? 'Options'}>
                <CommandEmpty className="py-3 text-center text-p-sm text-muted-foreground">{emptyMessage}</CommandEmpty>
                <CommandGroup>
                  {options.map((option) => {
                    const selected = value.includes(option.value);
                    return (
                      <CommandItem
                        key={option.value}
                        value={option.value}
                        keywords={[option.label]}
                        disabled={option.disabled}
                        aria-selected={selected}
                        onSelect={() =>
                          update(selected ? value.filter((v) => v !== option.value) : [...value, option.value])
                        }
                        className="flex cursor-pointer items-center gap-2 rounded-control p-2 text-p-sm text-neutral-700 data-[selected=true]:bg-neutral-50"
                      >
                        <span
                          aria-hidden="true"
                          className={cn(
                            'flex size-4 shrink-0 items-center justify-center rounded-chip border transition-colors',
                            selected ? 'border-brand-500 bg-brand-500' : 'border-neutral-300 bg-white',
                          )}
                        >
                          {selected && <HugeiconsIcon icon={Tick01Icon} size={12} color="white" strokeWidth={3} />}
                        </span>
                        {option.label}
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
      </FieldFrame>
    );
  },
});

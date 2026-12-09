/* eslint-disable jsx-a11y/role-has-required-aria-props -- Radix adds aria-controls to the trigger */
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowDown01Icon, Tick01Icon } from '@hugeicons-pro/core-stroke-standard';
import { useId, useState } from 'react';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/atoms/Command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/atoms/Popover';
import { FieldFrame, defineComponent } from '@/contract';
import { cn } from '@/lib/utils';
import { SelectComboboxPropsSchema, SelectComboboxValueSchema, selectComboboxMeta } from './SelectCombobox.schema';

export const SelectCombobox = defineComponent({
  name: 'SelectCombobox',
  tier: 'molecule',
  category: 'field',
  propsSchema: SelectComboboxPropsSchema,
  valueSchema: SelectComboboxValueSchema,
  meta: selectComboboxMeta,
  render: function SelectComboboxView({ props, ctx }) {
    const {
      label,
      description,
      required,
      disabled,
      readOnly,
      options,
      placeholder = 'Select…',
      searchPlaceholder = 'Search…',
      emptyMessage = 'No matches.',
    } = props;
    const id = useId();
    const [open, setOpen] = useState(false);
    const [value, setValue] = useState(() =>
      options.some((option) => option.value === props.value) ? (props.value as string) : '',
    );
    const selected = options.find((option) => option.value === value);
    const interactive = !disabled && !readOnly;

    return (
      <FieldFrame
        label={label}
        description={description}
        required={required}
        htmlFor={id}
        descriptionId={`${id}-description`}
      >
        <Popover open={interactive && open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <button
              id={id}
              type="button"
              role="combobox"
              aria-expanded={interactive && open}
              aria-readonly={readOnly || undefined}
              aria-required={required || undefined}
              aria-describedby={description ? `${id}-description` : undefined}
              disabled={disabled}
              className={cn(
                'flex h-8 w-full items-center justify-between gap-2 rounded-control border bg-background px-3 text-left text-p-sm transition-colors disabled:cursor-not-allowed disabled:opacity-50',
                open ? 'border-brand-500 ring-2 ring-brand-500/30' : 'border-border hover:border-neutral-400',
              )}
            >
              <span className={cn('truncate', selected ? 'text-neutral-900 dark:text-foreground' : 'text-neutral-500')}>
                {selected?.label ?? placeholder}
              </span>
              <HugeiconsIcon
                icon={ArrowDown01Icon}
                size={16}
                aria-hidden="true"
                className={cn('shrink-0 text-neutral-600 transition-transform', open && 'rotate-180')}
              />
            </button>
          </PopoverTrigger>
          <PopoverContent
            aria-label={label ?? 'Options'}
            className="rounded-card border border-border p-0 shadow-popover"
            align="start"
            style={{ width: 'var(--radix-popover-trigger-width)' }}
          >
            <Command>
              <CommandInput placeholder={searchPlaceholder} className="h-8 text-p-sm" />
              <CommandList aria-label={label ?? 'Options'}>
                <CommandEmpty className="py-3 text-center text-p-sm text-muted-foreground">{emptyMessage}</CommandEmpty>
                <CommandGroup>
                  {options.map((option) => {
                    const isSelected = option.value === value;
                    return (
                      <CommandItem
                        key={option.value}
                        value={option.value}
                        keywords={[option.label]}
                        disabled={option.disabled}
                        onSelect={() => {
                          setOpen(false);
                          if (isSelected) return;
                          setValue(option.value);
                          ctx.emit(option.value, 'commit');
                        }}
                        className={cn(
                          'flex cursor-pointer items-center justify-between gap-2 text-p-sm',
                          isSelected ? 'bg-brand-50 text-brand-600' : 'text-neutral-700',
                        )}
                      >
                        {option.label}
                        {isSelected && <HugeiconsIcon icon={Tick01Icon} size={14} aria-hidden="true" />}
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

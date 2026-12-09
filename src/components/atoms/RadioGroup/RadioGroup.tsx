import { useId, useState } from 'react';
import { FieldFrame, defineComponent } from '@/contract';
import { moveRadioSelection } from '@/lib/radioKeys';
import { cn } from '@/lib/utils';
import { RadioGroupPropsSchema, RadioGroupValueSchema, radioGroupMeta } from './RadioGroup.schema';

export const RadioGroup = defineComponent({
  name: 'RadioGroup',
  tier: 'atom',
  category: 'field',
  propsSchema: RadioGroupPropsSchema,
  valueSchema: RadioGroupValueSchema,
  meta: radioGroupMeta,
  render: function RadioGroupView({ props, ctx }) {
    const { label, description, required, disabled, readOnly, options } = props;
    const id = useId();
    const [value, setValue] = useState(props.value ?? '');
    const focusable =
      options.find((option) => option.value === value && !option.disabled) ??
      options.find((option) => !option.disabled);

    return (
      <FieldFrame
        label={label}
        description={description}
        required={required}
        labelId={`${id}-label`}
        descriptionId={`${id}-description`}
      >
        <div
          role="radiogroup"
          aria-labelledby={label ? `${id}-label` : undefined}
          aria-describedby={description ? `${id}-description` : undefined}
          aria-required={required || undefined}
          aria-readonly={readOnly || undefined}
          className="flex flex-col gap-1.5"
        >
          {options.map((option) => {
            const checked = option.value === value;
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={checked}
                disabled={disabled || option.disabled}
                tabIndex={option === focusable ? 0 : -1}
                onKeyDown={moveRadioSelection}
                onClick={() => {
                  if (readOnly || checked) return;
                  setValue(option.value);
                  ctx.emit(option.value, 'commit');
                }}
                className="flex items-start gap-2.5 rounded-control py-1 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border-[1.5px] transition-colors',
                    checked ? 'border-brand-500' : 'border-neutral-300 dark:border-border',
                  )}
                >
                  {checked && <span className="size-2 rounded-full bg-brand-500" />}
                </span>
                <span className="min-w-0">
                  <span
                    className={cn('block text-p-sm', checked ? 'font-medium text-foreground' : 'text-muted-foreground')}
                  >
                    {option.label}
                  </span>
                  {option.description && (
                    <span className="block text-p-xs text-muted-foreground">{option.description}</span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </FieldFrame>
    );
  },
});

import { useId, useState } from 'react';
import { defineComponent } from '@/contract';
import { CheckboxBase } from './CheckboxBase';
import { CheckboxPropsSchema, CheckboxValueSchema, checkboxMeta } from './Checkbox.schema';

export const Checkbox = defineComponent({
  name: 'Checkbox',
  tier: 'atom',
  category: 'field',
  propsSchema: CheckboxPropsSchema,
  valueSchema: CheckboxValueSchema,
  meta: checkboxMeta,
  // A required checkbox must be ticked.
  isEmpty: (value) => !value,
  render: function CheckboxView({ props, ctx }) {
    const { label, description, required, disabled, readOnly } = props;
    const id = useId();
    const [checked, setChecked] = useState(props.value ?? false);

    return (
      <div className="min-w-0 space-y-1">
        <label
          htmlFor={id}
          className="flex w-fit cursor-pointer items-center gap-2 text-p-sm text-neutral-700 has-disabled:cursor-not-allowed has-disabled:opacity-50 dark:text-foreground"
        >
          <CheckboxBase
            id={id}
            checked={checked}
            disabled={disabled}
            required={required}
            aria-readonly={readOnly || undefined}
            aria-describedby={description ? `${id}-description` : undefined}
            onChange={(event) => {
              if (readOnly) return;
              const next = event.currentTarget.checked;
              setChecked(next);
              ctx.emit(next, 'commit');
            }}
          />
          <span>
            {label}
            {required && (
              <span aria-hidden="true" className="ms-0.5 text-danger-600">
                *
              </span>
            )}
          </span>
        </label>
        {description && (
          <p id={`${id}-description`} className="ps-6 text-p-xs text-muted-foreground">
            {description}
          </p>
        )}
      </div>
    );
  },
});

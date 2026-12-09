import { useId, useState } from 'react';
import { FieldFrame, defineComponent } from '@/contract';
import { SelectBase, SelectContent, SelectItem, SelectTrigger, SelectValue } from './SelectBase';
import { SelectPropsSchema, SelectValueSchema, selectMeta } from './Select.schema';

export const Select = defineComponent({
  name: 'Select',
  tier: 'atom',
  category: 'field',
  propsSchema: SelectPropsSchema,
  valueSchema: SelectValueSchema,
  meta: selectMeta,
  render: function SelectView({ props, ctx }) {
    const { label, description, required, disabled, readOnly, options, placeholder = 'Select…' } = props;
    const id = useId();
    const [value, setValue] = useState(() =>
      options.some((option) => option.value === props.value) ? (props.value as string) : '',
    );

    return (
      <FieldFrame
        label={label}
        description={description}
        required={required}
        htmlFor={id}
        descriptionId={`${id}-description`}
      >
        <SelectBase
          value={value}
          disabled={disabled}
          required={required}
          open={readOnly ? false : undefined}
          onValueChange={(next) => {
            if (readOnly) return;
            setValue(next);
            ctx.emit(next, 'commit');
          }}
        >
          <SelectTrigger
            id={id}
            className="h-8 w-full"
            aria-readonly={readOnly || undefined}
            aria-describedby={description ? `${id}-description` : undefined}
          >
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
      </FieldFrame>
    );
  },
});

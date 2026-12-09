import { useId, useState } from 'react';
import { FieldFrame, defineComponent } from '@/contract';
import { PillTabsBase } from './PillTabsBase';
import { PillTabsPropsSchema, PillTabsValueSchema, pillTabsMeta } from './PillTabs.schema';

export const PillTabs = defineComponent({
  name: 'PillTabs',
  tier: 'atom',
  category: 'field',
  propsSchema: PillTabsPropsSchema,
  valueSchema: PillTabsValueSchema,
  meta: pillTabsMeta,
  render: function PillTabsView({ props, ctx }) {
    const { label, description, required, disabled, readOnly, options } = props;
    const id = useId();
    const [value, setValue] = useState(
      () =>
        options.find((option) => option.value === props.value)?.value ??
        options.find((option) => !option.disabled)?.value ??
        '',
    );

    return (
      <FieldFrame label={label} description={description} required={required} labelId={`${id}-label`}>
        <PillTabsBase
          labelledBy={label ? `${id}-label` : undefined}
          activeTab={value}
          tabs={options.map((option) => ({
            id: option.value,
            label: option.label,
            tooltip: option.description,
            disabled: disabled || option.disabled,
          }))}
          onChange={(next) => {
            if (readOnly || next === value) return;
            setValue(next);
            ctx.emit(next, 'commit');
          }}
        />
      </FieldFrame>
    );
  },
});

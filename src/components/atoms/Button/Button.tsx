import { defineComponent } from '@/contract';
import { ButtonBase } from './ButtonBase';
import { ButtonPropsSchema, ButtonValueSchema, buttonMeta } from './Button.schema';

/** Sends its `value` (or its label) with trigger `commit` when pressed. Never submits the card itself. */
export const Button = defineComponent({
  name: 'Button',
  tier: 'atom',
  category: 'action',
  propsSchema: ButtonPropsSchema,
  valueSchema: ButtonValueSchema,
  meta: buttonMeta,
  render: function ButtonView({ props, ctx }) {
    const { label, value, disabled, variant = 'secondary', size } = props;
    return (
      <ButtonBase
        type="button"
        variant={variant}
        size={size}
        disabled={disabled}
        onClick={() => ctx.emit(value ?? label, 'commit')}
      >
        {label}
      </ButtonBase>
    );
  },
});

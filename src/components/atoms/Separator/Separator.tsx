import * as SeparatorPrimitive from '@radix-ui/react-separator';
import { defineComponent } from '@/contract';
import { SeparatorPropsSchema, separatorMeta } from './Separator.schema';

export const Separator = defineComponent({
  name: 'Separator',
  tier: 'atom',
  category: 'display',
  propsSchema: SeparatorPropsSchema,
  meta: separatorMeta,
  render: function SeparatorView({ props }) {
    return (
      <SeparatorPrimitive.Root
        decorative
        orientation={props.orientation ?? 'horizontal'}
        className="shrink-0 bg-border data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:min-h-4 data-[orientation=vertical]:w-px"
      />
    );
  },
});

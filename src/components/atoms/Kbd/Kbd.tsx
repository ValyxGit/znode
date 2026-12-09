import { defineComponent } from '@/contract';
import { KbdBase } from './KbdBase';
import { KbdPropsSchema, kbdMeta } from './Kbd.schema';

export const Kbd = defineComponent({
  name: 'Kbd',
  tier: 'atom',
  category: 'display',
  propsSchema: KbdPropsSchema,
  meta: kbdMeta,
  render: function KbdView({ props }) {
    return <KbdBase>{props.label}</KbdBase>;
  },
});

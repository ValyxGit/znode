import { defineComponent } from '@/contract';
import { cardIcons } from '@/lib/icons';
import { CardIconBase } from './CardIconBase';
import { CardIconPropsSchema, cardIconMeta } from './CardIcon.schema';

export const CardIcon = defineComponent({
  name: 'CardIcon',
  tier: 'atom',
  category: 'display',
  propsSchema: CardIconPropsSchema,
  meta: cardIconMeta,
  render: function CardIconView({ props }) {
    const icon = <CardIconBase icon={cardIcons[props.icon]} />;
    return props.label ? (
      <span role="img" aria-label={props.label} className="inline-flex">
        {icon}
      </span>
    ) : (
      icon
    );
  },
});

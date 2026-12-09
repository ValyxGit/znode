import { CardIconBase } from '@/components/atoms/CardIcon';
import { defineComponent } from '@/contract';
import { cardIcons } from '@/lib/icons';
import { ChatCardHeaderPropsSchema, chatCardHeaderMeta } from './ChatCardHeader.schema';

export const ChatCardHeader = defineComponent({
  name: 'ChatCardHeader',
  tier: 'molecule',
  category: 'display',
  propsSchema: ChatCardHeaderPropsSchema,
  meta: chatCardHeaderMeta,
  render: function ChatCardHeaderView({ props }) {
    const { label, description, icon } = props;
    return (
      <div className="flex min-w-0 items-start gap-3">
        {icon && <CardIconBase icon={cardIcons[icon]} />}
        <div className="min-w-0 self-center">
          <h2 className="break-words text-p-sm font-medium text-foreground">{label}</h2>
          {description && <p className="break-words text-p-xs text-muted-foreground">{description}</p>}
        </div>
      </div>
    );
  },
});

import { defineComponent } from '@/contract';
import { ChatCardHeaderPropsSchema, chatCardHeaderMeta } from './ChatCardHeader.schema';
import { ChatCardHeaderBase } from './ChatCardHeaderBase';

export const ChatCardHeader = defineComponent({
  name: 'ChatCardHeader',
  tier: 'molecule',
  category: 'display',
  propsSchema: ChatCardHeaderPropsSchema,
  meta: chatCardHeaderMeta,
  render: function ChatCardHeaderView({ props }) {
    return <ChatCardHeaderBase label={props.label} description={props.description} icon={props.icon} />;
  },
});

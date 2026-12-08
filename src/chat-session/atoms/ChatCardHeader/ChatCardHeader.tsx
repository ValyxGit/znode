import { CardIcon } from '@/chat-session/atoms/CardIcon';
import { useChatBlockDiagnostics } from '@/chat-session/protocol/ChatBlockDiagnosticsContext';
import { validateChatProps } from '@/chat-session/protocol/validateChatProps';
import { ChatCardHeaderPropsSchema, type ChatCardHeaderProps } from './ChatCardHeader.schema';

function ChatCardHeader({ title, icon, description, actions, id }: ChatCardHeaderProps) {
  const diagnostics = useChatBlockDiagnostics();
  validateChatProps(
    ChatCardHeaderPropsSchema,
    { title, icon, description, actions, id },
    'ChatCardHeader',
    undefined,
    diagnostics,
  );
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex min-w-0 items-start gap-3">
        {icon && <CardIcon icon={icon} />}
        <div className="min-w-0 self-center">
          <h2 id={id} className="break-words text-p-sm font-medium text-foreground">
            {title}
          </h2>
          {description && <p className="break-words text-p-xs text-muted-foreground">{description}</p>}
        </div>
      </div>
      {actions}
    </div>
  );
}

ChatCardHeader.displayName = 'ChatCardHeader';

export { ChatCardHeader };

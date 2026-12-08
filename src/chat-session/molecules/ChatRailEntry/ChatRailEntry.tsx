import type { ReactNode } from 'react';
import { Button } from '@/primitives/button';
import { cn } from '@/lib/utils';

export type ChatRailEntryProps = {
  id: string;
  title: string;
  displayTitle?: string;
  active?: boolean;
  status?: string;
  /** When set (attention filter), show reason as primary line. */
  reason?: string;
  actions?: ReactNode;
  onOpen: () => void;
};

/**
 * One row in the Home chat rail (history / attention). Compose into product's `AgentChatRail`.
 */
function ChatRailEntry({
  id,
  title,
  displayTitle,
  active,
  status,
  reason,
  actions,
  onOpen,
}: ChatRailEntryProps) {
  const label = displayTitle ?? title;

  return (
    <li className="flex items-center gap-0.5">
      <Button
        size="sm"
        className={cn(
          'min-w-0 flex-1 justify-start gap-2 rounded-control px-2 text-p-xs font-normal',
          reason && 'h-auto whitespace-normal py-2',
          active && 'bg-brand-50 text-brand-700 hover:bg-brand-100',
        )}
        aria-current={active ? 'page' : undefined}
        aria-label={reason ? `${reason} · ${title}` : status ? `${title} · ${status}` : title}
        onClick={onOpen}
        title={title}
        data-chat-id={id}
      >
        {reason ? (
          <span className="min-w-0 flex-1 break-words text-left">
            <span className="block font-medium">{reason}</span>
            <span className="block text-muted-foreground">{title}</span>
          </span>
        ) : (
          <span className="min-w-0 flex-1 truncate text-left">{label}</span>
        )}
        {status && <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-warning-500" />}
      </Button>
      {actions}
    </li>
  );
}

ChatRailEntry.displayName = 'ChatRailEntry';

export { ChatRailEntry };

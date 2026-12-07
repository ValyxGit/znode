import { HugeiconsIcon } from '@hugeicons/react';
import type { ComponentProps, ReactNode } from 'react';
import { CardIcon } from '@/chat-session/atoms/CardIcon';

export function ChatCardHeader({
  title,
  icon,
  description,
  actions,
  id,
}: {
  title: string;
  icon?: ComponentProps<typeof HugeiconsIcon>['icon'];
  description?: ReactNode;
  actions?: ReactNode;
  id?: string;
}) {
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

/** @deprecated Use `ChatCardHeader` */
export const TdsCardHeader = ChatCardHeader;

ChatCardHeader.displayName = 'ChatCardHeader';

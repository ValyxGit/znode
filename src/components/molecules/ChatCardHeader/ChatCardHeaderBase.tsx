import type { ReactNode } from 'react';
import { CardIconBase } from '@/components/atoms/CardIcon';
import { cardIcons, type CardIconName } from '@/lib/icons';
import { cn } from '@/lib/utils';

export type ChatCardHeaderBaseProps = {
  label: string;
  description?: string;
  icon?: CardIconName;
  /** Actions at the top end, e.g. a download button. */
  end?: ReactNode;
  /** Ids for the heading and description, so the card body can point at them. */
  labelId?: string;
  descriptionId?: string;
  className?: string;
};

/**
 * Figma "Chat card / Header": 16px in from the top and sides, 12px under the text, then an edge-to-edge
 * divider. A 14/20 medium title and a 13/18 subtitle 4px below it (71px in all; 49px with a title only).
 */
export function ChatCardHeaderBase({
  label,
  description,
  icon,
  end,
  labelId,
  descriptionId,
  className,
}: ChatCardHeaderBaseProps) {
  return (
    <div data-slot="chat-card-header" className={cn('min-w-0 border-b border-border', className)}>
      <div className="flex min-w-0 items-start gap-3 px-4 pt-4 pb-3">
        {icon && <CardIconBase icon={cardIcons[icon]} />}
        <div className="flex min-w-0 flex-1 flex-col gap-1 self-center">
          <h2 id={labelId} className="text-p-sm font-medium break-words text-foreground">
            {label}
          </h2>
          {description && (
            <p id={descriptionId} className="text-[13px] leading-[18px] break-words text-muted-foreground">
              {description}
            </p>
          )}
        </div>
        {end && <div className="flex shrink-0 items-center gap-2">{end}</div>}
      </div>
    </div>
  );
}

import type { ReactNode } from 'react';

import { Button } from '@/chat-session/atoms/Button';
import { ChatCardSurface, chatCardPadded } from '@/chat-session/atoms/ChatCardSurface';

export type StoryCardHeader = {
  title: string;
  description?: string;
};

/** Stand-in for zoolander ChatInteractionCard chrome in Storybook (no host import). */
export function StoryCardDecorator({
  header,
  submitLabel = 'Continue',
  children,
  className = 'max-w-lg',
}: {
  header?: StoryCardHeader;
  submitLabel?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      {header ? (
        <header className="mb-3 space-y-1">
          <h2 className="text-p-md font-semibold text-foreground">{header.title}</h2>
          {header.description ? <p className="text-p-sm text-muted-foreground">{header.description}</p> : null}
        </header>
      ) : null}
      <ChatCardSurface className={chatCardPadded} density="padded">
        {children}
        <div className="flex justify-end pt-2">
          <Button type="button" variant="primary" size="sm" disabled>
            {submitLabel}
          </Button>
        </div>
      </ChatCardSurface>
    </div>
  );
}

import type { ReactNode } from 'react';
import { cn } from '@/primitives/utils';

/** Outgoing user bubble in a chat session transcript. */
export function AgentUserMessage({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={cn(
        'ml-auto w-fit max-w-[85%] whitespace-pre-wrap break-words rounded-card bg-neutral-100 px-4 py-2 text-p-sm dark:bg-muted',
        className,
      )}
    >
      {children}
    </p>
  );
}

AgentUserMessage.displayName = 'AgentUserMessage';

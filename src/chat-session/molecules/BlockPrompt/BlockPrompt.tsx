import { useId, type ReactNode } from 'react';
import { agentChatCard } from '@/chat-session/atoms/ChatCardSurface/ChatCardSurface';
import { cn } from '@/lib/utils';
import { useChatBlockDiagnostics } from '@/chat-session/protocol/ChatBlockDiagnosticsContext';
import { validateChatProps } from '@/chat-session/protocol/validateChatProps';
import { BlockPromptLlmPropsSchema, BlockPromptPropsSchema } from './BlockPrompt.schema';

export type BlockPromptProps = {
  title: string;
  titleId?: string;
  children: ReactNode;
  className?: string;
};

export function BlockPrompt({ title, titleId, children, className }: BlockPromptProps) {
  const diagnostics = useChatBlockDiagnostics();
  validateChatProps(
    BlockPromptPropsSchema,
    { title, titleId, children, className },
    'BlockPrompt',
    BlockPromptLlmPropsSchema,
    diagnostics,
  );
  const autoId = useId();
  const headingId = titleId ?? autoId;

  return (
    <section className={cn(agentChatCard, 'space-y-3 p-4', className)} aria-labelledby={headingId}>
      <h3 id={headingId} className="text-p-md font-medium text-neutral-700 dark:text-foreground">
        {title}
      </h3>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

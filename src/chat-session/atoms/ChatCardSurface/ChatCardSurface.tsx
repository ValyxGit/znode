import type { HTMLAttributes } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

export const agentChatCard = 'min-w-0 rounded-card border border-border bg-card shadow-card';

/** Padded in-thread card chrome (atoms/molecules/organisms). */
export const chatCardPadded = `${agentChatCard} space-y-3 p-4`;

const chatCardSurfaceVariants = cva(agentChatCard, {
  variants: {
    density: {
      default: '',
      padded: 'space-y-3 p-4',
    },
  },
  defaultVariants: { density: 'default' },
});

export type ChatCardSurfaceProps = HTMLAttributes<HTMLElement> &
  VariantProps<typeof chatCardSurfaceVariants> & {
    as?: 'div' | 'section' | 'article';
  };

function ChatCardSurface({
  as: Comp = 'section',
  density = 'default',
  className,
  ...props
}: ChatCardSurfaceProps) {
  return <Comp className={cn(chatCardSurfaceVariants({ density }), className)} {...props} />;
}

ChatCardSurface.displayName = 'ChatCardSurface';

export { ChatCardSurface };

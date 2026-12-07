import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export type ShimmerTextProps = HTMLAttributes<HTMLSpanElement>;

export function ShimmerText({ className, children, ...props }: ShimmerTextProps) {
  return (
    <span className={cn('t-chat-shimmer', className)} {...props}>
      {children}
    </span>
  );
}

ShimmerText.displayName = 'ShimmerText';

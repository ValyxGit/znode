import * as React from 'react';
import { cn } from '@/lib/utils';

function KbdBase({ className, children, ...props }: React.HTMLAttributes<HTMLElement>) {
  return (
    <kbd
      className={cn(
        'inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-chip border border-b-2 border-neutral-300 bg-neutral-100 px-1.5 align-middle font-mono text-p-sm font-normal leading-none text-neutral-700',
        className,
      )}
      {...props}
    >
      {children}
    </kbd>
  );
}

export { KbdBase };

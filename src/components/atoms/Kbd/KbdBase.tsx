import * as React from 'react';
import { cn } from '@/lib/utils';

/** The 20px number badge beside numbered options (Figma "Choice number"). */
function KbdBase({ className, children, ...props }: React.HTMLAttributes<HTMLElement>) {
  return (
    <kbd
      className={cn(
        'inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-[3px] bg-neutral-100 px-1 align-middle font-sans text-l-compact font-normal text-subtle-foreground',
        className,
      )}
      {...props}
    >
      {children}
    </kbd>
  );
}

export { KbdBase };

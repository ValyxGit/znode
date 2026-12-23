import * as React from 'react';

import { cn } from '@/lib/utils';

const InputBase = React.forwardRef<HTMLInputElement, React.ComponentProps<'input'>>(function InputBase(
  { className, type, ...props },
  ref,
) {
  return (
    <input
      ref={ref}
      type={type}
      data-slot="input"
      className={cn(
        'flex h-control w-full min-w-0 rounded-control border border-neutral-200 bg-background px-3 py-1 text-p-sm text-foreground outline-none transition-[border-color,box-shadow]',
        'placeholder:text-neutral-400 selection:bg-brand-500 selection:text-white',
        'file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-l-md file:font-medium file:text-neutral-700',
        'focus-visible:border-brand-500 focus-visible:ring-2 focus-visible:ring-brand-500/20',
        'aria-invalid:border-danger-500 aria-invalid:ring-2 aria-invalid:ring-danger-500/20',
        'disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-neutral-50 disabled:text-neutral-400 disabled:opacity-50',
        // A read-only input can't be typed into, so it shows no caret and no text cursor.
        '[&[readonly]]:cursor-default [&[readonly]]:caret-transparent',
        className,
      )}
      {...props}
    />
  );
});

export { InputBase };

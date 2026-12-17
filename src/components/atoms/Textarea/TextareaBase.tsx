import * as React from 'react';

import { cn } from '@/lib/utils';

const TextareaBase = React.forwardRef<HTMLTextAreaElement, React.ComponentProps<'textarea'>>(function TextareaBase(
  { className, ...props },
  ref,
) {
  return (
    <textarea
      ref={ref}
      data-slot="textarea"
      className={cn(
        'w-full resize-none rounded-control border border-neutral-200 bg-background px-3 py-2 text-p-sm text-neutral-700 outline-none transition-[border-color,box-shadow]',
        'placeholder:text-neutral-400 focus-visible:border-brand-500 focus-visible:ring-2 focus-visible:ring-brand-500/20',
        'aria-invalid:border-danger-500 aria-invalid:ring-2 aria-invalid:ring-danger-500/20',
        'disabled:cursor-not-allowed disabled:bg-neutral-50 disabled:text-neutral-400 disabled:opacity-50',
        // A read-only textarea can't be typed into, so it shows no caret and no text cursor.
        '[&[readonly]]:cursor-default [&[readonly]]:caret-transparent',
        className,
      )}
      {...props}
    />
  );
});

export { TextareaBase };

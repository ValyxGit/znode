import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/utils';

/**
 * ButtonGroup — a flex wrapper that clusters Button instances with
 * consistent spacing and alignment.
 *
 * Used for: form footers (Cancel + Save), header right-actions (Filter +
 * Columns + Settings), detail-page action clusters, drawer footers.
 *
 * Intentionally minimal — no "attached" / segmented mode (use PillTabs for
 * that), no "equal-width" prop (use individual Button widths).
 */
const buttonGroupVariants = cva('inline-flex', {
  variants: {
    orientation: {
      horizontal: 'flex-row items-center',
      vertical: 'flex-col items-stretch',
    },
    gap: {
      sm: 'gap-[4px]',
      default: 'gap-[8px]',
      lg: 'gap-[12px]',
    },
    align: {
      start: 'justify-start',
      center: 'justify-center',
      end: 'justify-end',
      between: 'justify-between w-full',
    },
  },
  defaultVariants: {
    orientation: 'horizontal',
    gap: 'default',
    align: 'start',
  },
});

function ButtonGroup({
  className,
  orientation,
  gap,
  align,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & VariantProps<typeof buttonGroupVariants>) {
  return (
    <div
      data-slot="button-group"
      className={cn(buttonGroupVariants({ orientation, gap, align, className }))}
      role="group"
      {...props}
    />
  );
}

export { ButtonGroup, buttonGroupVariants };

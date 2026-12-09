import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/utils';

/**
 * Button — the canonical interactive primitive.
 *
 * Variant philosophy (Stripe-style single primary, Linear-style ghost-first):
 *   - `ghost` is the default workhorse — most buttons in the product should be ghost.
 *   - `primary` is the brand-colored hero action (brand-600). Use sparingly —
 *     at most a few times per screen, only for the action you most want users to take.
 *   - `secondary` for Cancel / non-primary alternatives.
 *   - `destructive` (tinted) for the hero destructive action — usually inside an
 *     AlertDialog footer. For inline destructive (e.g. row action), prefer
 *     `<Button variant="ghost" className="text-danger-700 hover:bg-danger-50">`.
 *   - `link` for inline text actions.
 *
 * Sizes:
 *   - `sm` (28px, 13px text, 3px radius) — compact actions, table row actions and toolbars.
 *   - `default` (32px, 13px text, 4px radius) — forms, filters, modals, search actions and most interactions.
 *   Sizes and weights follow the Figma Foundations: primary text is bold, secondary semibold.
 *   - `lg` (40px) — prominent creation actions, major submissions and high-emphasis CTAs.
 *   - `icon-sm` (28×28), `icon` (32×32), `icon-lg` (40×40) — icon-only buttons.
 *
 * Choose size by context; emphasis is controlled separately by the variant.
 *
 * Text uses Label tokens — tighter line-height than
 * Paragraph, designed for UI controls.
 */
const buttonVariants = cva(
  'relative inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium cursor-pointer ' +
    'transition-[background-color,border-color,color,box-shadow,transform] duration-150 ease-out ' +
    'active:scale-[0.97] active:transition-transform active:duration-75 ' +
    'disabled:pointer-events-none disabled:opacity-50 ' +
    "[&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 " +
    'outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-offset-background',
  {
    variants: {
      variant: {
        // The 1px transparent border keeps primary and secondary the same size; the ring is drawn by buttons.css.
        primary:
          'dashboard-button-primary border border-transparent bg-brand-600 font-bold text-white hover:bg-brand-700 focus-visible:ring-brand-700/40',
        secondary:
          'dashboard-button-secondary bg-white border font-semibold hover:bg-neutral-50 focus-visible:ring-brand-500/40',
        ghost: 'text-neutral-700 hover:bg-neutral-100 focus-visible:ring-brand-500/40',
        destructive:
          'bg-danger-50 border border-danger-200 text-danger-700 hover:bg-danger-100 focus-visible:ring-danger-500/40',
        link: 'text-brand-500 underline-offset-4 hover:underline focus-visible:ring-brand-500/40',
      },
      size: {
        default: 'h-8 px-3 text-l-compact rounded-chip',
        sm: 'h-7 px-2 text-l-compact rounded-[3px]',
        lg: 'h-10 px-4 text-l-md rounded-control',
        icon: 'size-8 rounded-control',
        'icon-sm': 'size-7 rounded-chip',
        'icon-lg': 'size-10 rounded-control',
      },
    },
    defaultVariants: {
      variant: 'ghost',
      size: 'default',
    },
  },
);

export type ButtonBaseProps = React.ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
    loading?: boolean;
    success?: boolean;
    successLabel?: string;
  };

const ButtonBase = React.forwardRef<HTMLButtonElement, ButtonBaseProps>(function ButtonBase(
  {
    className,
    variant,
    size,
    asChild = false,
    loading = false,
    success = false,
    successLabel = 'Saved',
    disabled,
    children,
    ...props
  },
  ref,
) {
  const Comp = asChild ? Slot : 'button';

  // When loading, hide label visually but keep it in flow so width stays
  // constant — no reflow, button can't be re-clicked, and a spinner overlays.
  if (loading && !asChild) {
    return (
      <Comp
        ref={ref}
        data-slot="button"
        data-loading="true"
        aria-busy="true"
        disabled={disabled || loading}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      >
        <span className="invisible inline-flex items-center gap-2">{children}</span>
        <span
          aria-hidden
          className="absolute inset-0 flex items-center justify-center animate-in fade-in zoom-in-90 duration-150"
        >
          <Spinner />
        </span>
      </Comp>
    );
  }

  // Success: cross-fade label with a tick + successLabel for ~1.2s.
  // Width is held by the original children rendered invisibly.
  if (success && !asChild) {
    return (
      <Comp
        ref={ref}
        data-slot="button"
        data-success="true"
        disabled={disabled}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      >
        <span className="invisible inline-flex items-center gap-2">{children}</span>
        <span
          aria-live="polite"
          className="absolute inset-0 flex items-center justify-center gap-2 animate-in fade-in zoom-in-95 duration-200"
        >
          <CheckIcon />
          {successLabel}
        </span>
      </Comp>
    );
  }

  return (
    <Comp
      ref={ref}
      data-slot="button"
      disabled={disabled}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    >
      {children}
    </Comp>
  );
});

function Spinner() {
  return (
    <svg className="size-4 animate-spin" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" />
      <path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg className="size-4" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M3.5 8.5l3 3 6-6.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export { ButtonBase, buttonVariants };

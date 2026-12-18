import * as React from 'react';
import { type VariantProps } from 'class-variance-authority';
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
declare const buttonVariants: (props?: ({
    variant?: "destructive" | "ghost" | "link" | "primary" | "secondary" | null | undefined;
    size?: "default" | "icon" | "icon-lg" | "icon-sm" | "lg" | "sm" | null | undefined;
} & import("class-variance-authority/types").ClassProp) | undefined) => string;
export type ButtonBaseProps = React.ComponentProps<'button'> & VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
    loading?: boolean;
    success?: boolean;
    successLabel?: string;
};
declare const ButtonBase: React.ForwardRefExoticComponent<Omit<ButtonBaseProps, "ref"> & React.RefAttributes<HTMLButtonElement>>;
export { ButtonBase, buttonVariants };
//# sourceMappingURL=ButtonBase.d.ts.map
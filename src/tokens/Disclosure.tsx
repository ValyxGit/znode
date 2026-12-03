import type { DetailsHTMLAttributes, HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type DisclosureProps = Omit<DetailsHTMLAttributes<HTMLDetailsElement>, "open"> & {
  summary: ReactNode;
  summaryClassName?: string;
  /** Initial open state for uncontrolled disclosures (maps to the native `open` attribute). */
  defaultOpen?: boolean;
  open?: boolean;
};

export function Disclosure({
  summary,
  summaryClassName,
  className,
  children,
  defaultOpen,
  open,
  ...props
}: DisclosureProps) {
  const openProps =
    open !== undefined ? { open } : defaultOpen ? { open: true as const } : {};

  return (
    <details
      className={cn("rounded-card border border-border bg-card", className)}
      {...openProps}
      {...props}
    >
      <summary
        className={cn(
          "cursor-pointer list-none px-4 py-3 text-p-sm font-medium marker:content-none [&::-webkit-details-marker]:hidden",
          summaryClassName,
        )}
      >
        {summary}
      </summary>
      <div className="border-t border-border px-4 py-3">{children}</div>
    </details>
  );
}

Disclosure.displayName = "Disclosure";

export type FormGroupProps = {
  legend: ReactNode;
  children: ReactNode;
  className?: string;
  legendClassName?: string;
} & Omit<DetailsHTMLAttributes<HTMLFieldSetElement>, "children">;

export function FormGroup({
  legend,
  children,
  className,
  legendClassName,
  ...props
}: FormGroupProps) {
  return (
    <fieldset className={cn("space-y-2", className)} {...props}>
      <legend className={cn("text-p-sm font-medium", legendClassName)}>{legend}</legend>
      {children}
    </fieldset>
  );
}

FormGroup.displayName = "FormGroup";

export type StatusMessageProps = HTMLAttributes<HTMLDivElement> & {
  role?: "status" | "alert";
};

export function StatusMessage({
  className,
  role = "status",
  children,
  ...props
}: StatusMessageProps) {
  return (
    <div role={role} className={cn("text-p-sm text-muted-foreground", className)} {...props}>
      {children}
    </div>
  );
}

StatusMessage.displayName = "StatusMessage";
import * as React from "react";
import { cn } from "./utils";

/** Wrapper that makes an input + prefix/suffix addons look like a single unit. */
function InputGroup({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("flex items-stretch w-full", className)} {...props}>
      {children}
    </div>
  );
}

/** Prefix/suffix container (left or right side of an InputGroup). */
function InputGroupAddon({
  align = "inline-start",
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  align?: "inline-start" | "inline-end";
}) {
  return (
    <div
      className={cn(
        "flex items-center shrink-0",
        align === "inline-end" && "order-last",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

/** Static text addon (e.g. "$", "kg"). */
function InputGroupText({ className, children, ...props }: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn("inline-flex items-center px-2 text-p-sm text-muted-foreground", className)}
      {...props}
    >
      {children}
    </span>
  );
}

/** The actual `<input>` inside an InputGroup — sits between addons. */
const InputGroupInput = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      "min-w-0 flex-1 bg-transparent text-p-sm outline-none placeholder:text-muted-foreground",
      className,
    )}
    {...props}
  />
));
InputGroupInput.displayName = "InputGroupInput";

/** An icon/button addon (e.g. validation icon). */
function InputGroupButton({
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex items-center justify-center px-1 text-muted-foreground hover:text-foreground transition-colors",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export { InputGroup, InputGroupAddon, InputGroupText, InputGroupInput, InputGroupButton };

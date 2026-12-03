import { forwardRef, type ComponentProps } from "react";
import { cn } from "./utils";

/** Native checkbox using the dashboard's shared checked and indeterminate styling. */
export const Checkbox = forwardRef<HTMLInputElement, Omit<ComponentProps<"input">, "type">>(
  function Checkbox({ className, ...props }, ref) {
    return (
      <input
        ref={ref}
        type="checkbox"
        className={cn(
          "size-4 shrink-0 appearance-none rounded-chip focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500",
          className,
        )}
        {...props}
      />
    );
  },
);

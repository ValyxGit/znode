import type * as React from "react";
import type { ReactNode } from "react";
import { cn } from "./utils";

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("bg-accent animate-pulse rounded-md", className)}
      {...props}
    />
  );
}

/**
 * SkeletonSwap — crossfade between a skeleton and the resolved content.
 *
 * When `loading` is true, renders `fallback`. When it flips to false,
 * the resolved children mount with a 200ms fade-in (`crossfade-in` from
 * `theme.css`). React's reconciler handles the unmount of the skeleton,
 * so this is a "fade-in only" crossfade — cheaper than a true two-element
 * crossfade and reads identically to the eye.
 *
 * Usage:
 *   <SkeletonSwap loading={isLoading} fallback={<Skeleton className="h-8 w-40" />}>
 *     <span className="text-h4">{data.value}</span>
 *   </SkeletonSwap>
 */
function SkeletonSwap({
  loading,
  fallback,
  children,
}: {
  loading: boolean;
  fallback: ReactNode;
  children: ReactNode;
}) {
  if (loading) return <>{fallback}</>;
  return <div className="crossfade-in">{children}</div>;
}

export { Skeleton, SkeletonSwap };

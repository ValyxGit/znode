import { HugeiconsIcon } from '@hugeicons/react';
import { Upload01Icon } from '@hugeicons-pro/core-stroke-standard';
import type { ReactNode } from 'react';

export const reconciliationFileTarget =
  'relative inline-flex min-w-0 cursor-pointer items-center gap-2 rounded-control text-left text-p-sm font-normal text-neutral-700 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 focus-within:ring-2 focus-within:ring-brand-500/40 dark:text-foreground';

export function FileDropTargetLabel({ children, description }: { children: ReactNode; description?: string }) {
  return (
    <>
      <HugeiconsIcon icon={Upload01Icon} size={16} className="shrink-0" aria-hidden="true" />
      <span>
        {children}
        {description && <span className="block text-p-xs text-muted-foreground">{description}</span>}
      </span>
    </>
  );
}

/** @deprecated Use FileDropTargetLabel */
export const ReconciliationFileTargetLabel = FileDropTargetLabel;

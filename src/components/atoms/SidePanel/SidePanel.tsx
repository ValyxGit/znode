'use client';

import { useRef, type ReactNode } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { CancelIcon, Icon } from '@/icons';
import { cn } from '@/lib/utils';
import '@/styles/overlay-motion.css';

export type SidePanelProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Heading of the panel, e.g. the file name. Also names the dialog. */
  label: string;
  /** Name of the close button. Default "Close". */
  closeLabel?: string;
  children: ReactNode;
  className?: string;
};

/**
 * A modal panel that slides in from the right edge of the window, 60% of its width (at least 640px; the full width on
 * small screens): a heading with a close button, then its content, which scrolls. Esc, the close button or a click outside closes it, and focus returns to what opened it.
 */
export function SidePanel({ open, onOpenChange, label, closeLabel = 'Close', children, className }: SidePanelProps) {
  // Radix returns focus only to its own Trigger; the opener here is the caller's button, so remember it.
  const opener = useRef<HTMLElement | null>(null);
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay data-slot="sheet-overlay" className="fixed inset-0 z-50 bg-neutral-900/20" />
        <DialogPrimitive.Content
          data-slot="sheet-content"
          data-side="right"
          aria-describedby={undefined}
          onOpenAutoFocus={(event) => {
            opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
            // Focus the panel, not its first control: the close button would open with a focus ring.
            event.preventDefault();
            (event.currentTarget as HTMLElement).focus();
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            opener.current?.focus();
          }}
          className={cn(
            'fixed inset-y-0 inset-e-0 z-50 flex w-full md:w-[60vw] md:min-w-160 flex-col border-s border-border bg-background text-foreground shadow-popover outline-none',
            className,
          )}
        >
          <div className="flex h-14 shrink-0 items-center gap-3 border-b border-border px-5">
            <DialogPrimitive.Title className="min-w-0 flex-1 truncate text-p-md font-medium text-neutral-700 dark:text-foreground">
              {label}
            </DialogPrimitive.Title>
            <DialogPrimitive.Close
              aria-label={closeLabel}
              title={closeLabel}
              className="flex size-8 shrink-0 items-center justify-center rounded-control text-neutral-700 outline-none hover:bg-neutral-100 focus-visible:ring-2 focus-visible:ring-brand-500/40 dark:text-foreground dark:hover:bg-muted"
            >
              <Icon icon={CancelIcon} size={16} aria-hidden="true" />
            </DialogPrimitive.Close>
          </div>
          <div className="min-h-0 flex-1 overflow-auto p-5">{children}</div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

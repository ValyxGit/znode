'use client';

import { createContext, useContext, useId, useLayoutEffect, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { CancelIcon, Icon } from '@/icons';
import { cn } from '@/lib/utils';

const ContainerContext = createContext<HTMLElement | null | undefined>(undefined);

/**
 * The host wraps its cards in this to say where side panels go: `container` is the element the panel takes half of,
 * a `relative` flex row whose other child (the chat) shrinks to make room. Pass null until that element is mounted.
 */
export function SidePanelContainer({ container, children }: { container: HTMLElement | null; children: ReactNode }) {
  return <ContainerContext.Provider value={container}>{children}</ContainerContext.Provider>;
}

export type SidePanelProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Heading of the panel, e.g. the file name. Also names the region. */
  label: string;
  /** Name of the close button. Default "Close". */
  closeLabel?: string;
  /** Anything: a component with its data, e.g. `<Spreadsheet {...ctx.child('sheet')} src={url} />`. */
  children: ReactNode;
  className?: string;
};

/**
 * The one side panel, for any content. It sits beside the chat, half as wide as its parent (the host's
 * SidePanelContainer; without one, the window), and the chat stays usable: no overlay, no sliding in. On a small screen
 * it covers the parent. The content mounts only while the panel is open, and stays in the caller's React tree, so its
 * events reach the caller as usual. One panel is open per parent: opening another closes the first.
 * The close button or Esc inside the panel closes it.
 */
export function SidePanel({ open, onOpenChange, ...panel }: SidePanelProps) {
  const container = useContext(ContainerContext);
  if (!open || container === null) return null;
  return createPortal(
    <Panel {...panel} docked={container !== undefined} onClose={() => onOpenChange(false)} />,
    container ?? document.body,
  );
}

/** The open panel of each parent, by how to close it. */
const openPanels = new WeakMap<Element, { current: () => void }>();

type PanelProps = Pick<SidePanelProps, 'label' | 'closeLabel' | 'children' | 'className'> & {
  docked: boolean;
  onClose: () => void;
};

function Panel({ label, closeLabel = 'Close', children, className, docked, onClose }: PanelProps) {
  const labelId = useId();
  const ref = useRef<HTMLElement>(null);
  const close = useRef(onClose);
  useLayoutEffect(() => {
    close.current = onClose;
  });

  useLayoutEffect(() => {
    const panel = ref.current;
    const parent = panel?.parentElement;
    if (!panel || !parent) return;
    openPanels.get(parent)?.current();
    openPanels.set(parent, close);

    const opener = document.activeElement;
    // Focus the panel, not its first control: the close button would open with a focus ring.
    panel.focus({ preventScroll: true });
    return () => {
      if (openPanels.get(parent) === close) openPanels.delete(parent);
      // Give focus back only if the panel still has it: the user may be typing in the chat, or in the next panel.
      if (panel.contains(document.activeElement) && opener instanceof HTMLElement) opener.focus();
    };
  }, []);

  function onKeyDown(event: KeyboardEvent) {
    // A menu or a cell being edited handles its own Esc first.
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    event.preventDefault();
    onClose();
  }

  return (
    // Esc is a shortcut for the close button, which is there for everyone else.
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <section
      ref={ref}
      data-slot="side-panel"
      aria-labelledby={labelId}
      tabIndex={-1}
      onKeyDown={onKeyDown}
      className={cn(
        'flex w-1/2 min-w-0 shrink-0 flex-col border-s border-border bg-background text-foreground outline-none max-md:inset-0 max-md:w-full',
        docked ? 'max-md:absolute max-md:z-10' : 'fixed inset-y-0 inset-e-0 z-50',
        className,
      )}
    >
      <div className="flex h-14 shrink-0 items-center gap-3 border-b border-border px-5">
        <h2
          id={labelId}
          className="min-w-0 flex-1 truncate text-p-md font-medium text-neutral-700 dark:text-foreground"
        >
          {label}
        </h2>
        <button
          type="button"
          aria-label={closeLabel}
          title={closeLabel}
          onClick={onClose}
          className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-control text-neutral-700 outline-none hover:bg-neutral-100 focus-visible:ring-2 focus-visible:ring-brand-500/40 dark:text-foreground dark:hover:bg-muted"
        >
          <Icon icon={CancelIcon} size={16} aria-hidden="true" />
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-auto p-5">{children}</div>
    </section>
  );
}

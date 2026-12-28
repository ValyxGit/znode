'use client';

import {
  createContext,
  useContext,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { CancelIcon, Icon } from '@/icons';
import { cn } from '@/lib/utils';

const ContainerContext = createContext<HTMLElement | null | undefined>(undefined);

/** The panel this content is in: undefined outside a panel, null until that panel is mounted. */
const OuterPanelContext = createContext<HTMLElement | null | undefined>(undefined);

/**
 * The host wraps its cards in this to say where side panels go: `container` is the element the panel shares with the
 * chat, a `relative` flex row whose other child (the chat) shrinks and grows as the panel is resized. Pass null until that element is mounted.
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
 * SidePanelContainer; without one, the window), and the chat stays usable: no overlay, no sliding in. Dragging its edge
 * changes its width, and the chat takes the rest; the width is kept for the next panel. On a small screen it covers
 * the parent. The content mounts only while the panel is open, and stays in the caller's React tree, so its
 * events reach the caller as usual. One panel is open per parent: opening another closes the first. A panel opened from
 * inside a panel (a file of a table shown there) covers that one instead, and closing it goes back.
 * The close button or Esc inside the panel closes it.
 */
export function SidePanel({ open, onOpenChange, ...panel }: SidePanelProps) {
  const host = useContext(ContainerContext);
  const outer = useContext(OuterPanelContext);
  const container = outer === undefined ? host : outer;
  if (!open || container === null) return null;
  const placement = outer ? 'nested' : container ? 'docked' : 'window';
  return createPortal(
    <Panel {...panel} placement={placement} onClose={() => onOpenChange(false)} />,
    container ?? document.body,
  );
}

/** Neither side can be dragged narrower than this, in pixels: the panel, and the chat beside it. */
const MIN_PANEL = 320;
const MIN_CHAT = 360;
const HALF = 50;
const KEY_STEP = 5;

/** The width the user last dragged a panel to, as a percentage of its parent. Kept until the page is reloaded. */
let chosenWidth = HALF;

/** The widths a panel can take in `parent`, as percentages of it. A parent with no room for both allows only half. */
function widthLimits(parentWidth: number) {
  const min = (MIN_PANEL / parentWidth) * 100;
  const max = 100 - (MIN_CHAT / parentWidth) * 100;
  return parentWidth > 0 && min <= max ? { min, max } : { min: HALF, max: HALF };
}

/** The open panel of each parent, by how to close it. */
const openPanels = new WeakMap<Element, { current: () => void }>();

type PanelProps = Pick<SidePanelProps, 'label' | 'closeLabel' | 'children' | 'className'> & {
  /** Beside the chat, over half the window, or covering the panel it was opened from. */
  placement: 'docked' | 'window' | 'nested';
  onClose: () => void;
};

function Panel({ label, closeLabel = 'Close', children, className, placement, onClose }: PanelProps) {
  const labelId = useId();
  const ref = useRef<HTMLElement>(null);
  const [element, setElement] = useState<HTMLElement | null>(null);
  const nested = placement === 'nested';
  const close = useRef(onClose);
  const [width, setWidth] = useState(chosenWidth);
  useLayoutEffect(() => {
    close.current = onClose;
  });

  useLayoutEffect(() => {
    const panel = ref.current;
    const parent = panel?.parentElement;
    if (!panel || !parent) return;
    openPanels.get(parent)?.current();
    openPanels.set(parent, close);
    setElement(panel);

    const opener = document.activeElement;
    // What a nested panel covers can't be reached until it closes, except the outer panel's edge.
    const covered = nested
      ? [...parent.children].filter((child) => child !== panel && child.getAttribute('role') !== 'separator')
      : [];
    for (const child of covered) child.setAttribute('inert', '');
    // Focus the panel, not its first control: the close button would open with a focus ring.
    panel.focus({ preventScroll: true });
    return () => {
      if (openPanels.get(parent) === close) openPanels.delete(parent);
      for (const child of covered) child.removeAttribute('inert');
      // Give focus back only if the panel still has it: the user may be typing in the chat, or in the next panel.
      if (panel.contains(document.activeElement) && opener instanceof HTMLElement) opener.focus();
    };
  }, [nested]);

  function onKeyDown(event: KeyboardEvent) {
    // A menu or a cell being edited handles its own Esc first.
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    event.preventDefault();
    onClose();
  }

  function resize(next: number) {
    chosenWidth = next;
    setWidth(next);
  }

  // The limits are in the CSS too, so they hold when the window gets narrower after a drag.
  const panelStyle = {
    '--side-panel-width':
      width === HALF ? '50%' : `clamp(${MIN_PANEL}px, ${width}%, max(${MIN_PANEL}px, 100% - ${MIN_CHAT}px))`,
  } as CSSProperties;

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
        'flex min-w-0 shrink-0 flex-col bg-background text-foreground outline-none',
        nested ? 'absolute inset-0 z-10' : 'w-(--side-panel-width) border-s border-border max-md:inset-0 max-md:w-full',
        placement === 'docked' && 'relative max-md:absolute max-md:z-10',
        placement === 'window' && 'fixed inset-y-0 inset-e-0 z-50',
        className,
      )}
      style={panelStyle}
    >
      {!nested && <ResizeHandle panel={ref} width={width} onResize={resize} />}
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
      <div className="min-h-0 flex-1 overflow-auto p-5">
        <OuterPanelContext.Provider value={element}>{children}</OuterPanelContext.Provider>
      </div>
    </section>
  );
}

type ResizeHandleProps = {
  panel: { current: HTMLElement | null };
  /** The panel's width, as a percentage of its parent. */
  width: number;
  onResize: (width: number) => void;
};

/** The panel's inner edge: drag it, or use the arrow keys, to change the width; double-click for half and half. */
function ResizeHandle({ panel, width, onResize }: ResizeHandleProps) {
  /** The pointer's distance from the edge when the drag began, so the edge doesn't jump to the pointer. */
  const grip = useRef<number | null>(null);
  const [dragging, setDragging] = useState(false);

  /** Where the panel can go: its parent when docked beside the chat, else the window. */
  function parentWidth() {
    const element = panel.current;
    if (!element) return 0;
    return getComputedStyle(element).position === 'fixed'
      ? window.innerWidth
      : (element.parentElement?.clientWidth ?? 0);
  }

  function resizeTo(next: number) {
    const { min, max } = widthLimits(parentWidth());
    onResize(Math.min(max, Math.max(min, next)));
  }

  const isRtl = () => panel.current !== null && getComputedStyle(panel.current).direction === 'rtl';

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    const box = panel.current?.getBoundingClientRect();
    if (event.button !== 0 || !box) return;
    event.preventDefault(); // no text selection while dragging
    event.currentTarget.focus({ preventScroll: true });
    event.currentTarget.setPointerCapture(event.pointerId);
    grip.current = event.clientX - (isRtl() ? box.right : box.left);
    setDragging(true);
  }

  function onPointerMove(event: PointerEvent) {
    const box = panel.current?.getBoundingClientRect();
    if (grip.current === null || !box) return;
    const edge = event.clientX - grip.current;
    resizeTo(((isRtl() ? edge - box.left : box.right - edge) / parentWidth()) * 100);
  }

  function endDrag() {
    grip.current = null;
    setDragging(false);
  }

  function onKeyDown(event: KeyboardEvent) {
    const wider = isRtl() ? 'ArrowRight' : 'ArrowLeft';
    const narrower = isRtl() ? 'ArrowLeft' : 'ArrowRight';
    const next = { [wider]: width + KEY_STEP, [narrower]: width - KEY_STEP, Home: 0, End: 100 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    resizeTo(next);
  }

  return (
    // A focusable separator is a widget (a window splitter), which the rule doesn't know.
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label="Resize panel"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(width)}
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      data-dragging={dragging || undefined}
      title="Drag to resize. Double-click for half and half."
      className="group/resize absolute inset-y-0 -inset-s-1.5 z-20 flex w-3 cursor-col-resize touch-none justify-center outline-none max-md:hidden"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onLostPointerCapture={endDrag}
      onDoubleClick={() => onResize(HALF)}
      onKeyDown={onKeyDown}
    >
      <span
        aria-hidden="true"
        className="h-full w-0.5 bg-transparent transition-colors group-hover/resize:bg-brand-500 group-focus-visible/resize:bg-brand-500 group-data-dragging/resize:bg-brand-500"
      />
    </div>
  );
}

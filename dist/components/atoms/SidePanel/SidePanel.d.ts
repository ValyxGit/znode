import { type ReactNode } from 'react';
/**
 * The host wraps its cards in this to say where side panels go: `container` is the element the panel shares with the
 * chat, a `relative` flex row whose other child (the chat) shrinks and grows as the panel is resized. Pass null until that element is mounted.
 */
export declare function SidePanelContainer({ container, children }: {
    container: HTMLElement | null;
    children: ReactNode;
}): import("react").JSX.Element;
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
export declare function SidePanel({ open, onOpenChange, ...panel }: SidePanelProps): import("react").ReactPortal | null;
//# sourceMappingURL=SidePanel.d.ts.map
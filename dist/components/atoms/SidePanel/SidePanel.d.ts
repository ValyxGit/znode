import { type ReactNode } from 'react';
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
export declare function SidePanel({ open, onOpenChange, label, closeLabel, children, className }: SidePanelProps): import("react").JSX.Element;
//# sourceMappingURL=SidePanel.d.ts.map
import type { ReactNode } from 'react';
import { type CardIconName } from '@/lib/icons';
export type ChatCardHeaderBaseProps = {
    label: string;
    description?: string;
    icon?: CardIconName;
    /** Actions at the top end, e.g. a download button. */
    end?: ReactNode;
    /** Ids for the heading and description, so the card body can point at them. */
    labelId?: string;
    descriptionId?: string;
    className?: string;
};
/**
 * Figma "Chat card / Header": 16px in from the top and sides, 12px under the text, then an edge-to-edge
 * divider. The description sits 4px below the title.
 */
export declare function ChatCardHeaderBase({ label, description, icon, end, labelId, descriptionId, className, }: ChatCardHeaderBaseProps): import("react").JSX.Element;
//# sourceMappingURL=ChatCardHeaderBase.d.ts.map
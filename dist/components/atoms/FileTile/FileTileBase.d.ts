import { type ReactNode } from 'react';
export type FileTileBaseProps = {
    name: string;
    details?: string;
    /**
     * `tile`: a card with the details under the name, 320px wide (Figma "FileRow").
     * `chip`: one compact line, as wide as its name up to 320px (Figma "Email builder / Attachment").
     * Both shrink with a narrower parent.
     */
    appearance?: 'tile' | 'chip';
    downloadUrl?: string;
    /** Controls at the end, e.g. remove. */
    actions?: ReactNode;
    /** Makes the icon, name and detail a button, e.g. to show the file in a panel. It reads "Open <name> <detail>". */
    onOpen?: () => void;
    className?: string;
};
/**
 * A file: icon, name and detail, with optional open, download and actions. A long name is cut before its extension
 * and shown in full in a tooltip. Composed by FileAttachment, FileUpload and
 * EmailDraft.
 */
export declare function FileTileBase({ name, details, appearance, downloadUrl, actions, onOpen, className, }: FileTileBaseProps): import("react").JSX.Element;
//# sourceMappingURL=FileTileBase.d.ts.map
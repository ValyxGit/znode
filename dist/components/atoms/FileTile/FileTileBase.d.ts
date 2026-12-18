import type { ReactNode } from 'react';
export type FileTileBaseProps = {
    name: string;
    details?: string;
    /**
     * `tile`: a raised card, sized to its content (Figma "File attachment / Record count", 58px).
     * `row`: full width, flat, for a file inside a form (Figma "File upload / Validated").
     * `chip`: one compact line (Figma "Email builder / Attachment").
     */
    appearance?: 'tile' | 'row' | 'chip';
    downloadUrl?: string;
    /** Controls at the end, e.g. replace and remove. */
    actions?: ReactNode;
    /** Makes the icon, name and detail a button, e.g. to show the file in a panel. It reads "Open <name> <detail>". */
    onOpen?: () => void;
    className?: string;
};
/** A file: icon, name and detail, with optional open, download and actions. Composed by FileAttachment, FileUpload and EmailDraft. */
export declare function FileTileBase({ name, details, appearance, downloadUrl, actions, onOpen, className, }: FileTileBaseProps): import("react").JSX.Element;
//# sourceMappingURL=FileTileBase.d.ts.map
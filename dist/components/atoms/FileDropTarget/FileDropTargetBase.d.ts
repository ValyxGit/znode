import { type ReactNode, type Ref } from 'react';
export declare function formatBytes(bytes: number): string;
/** Same rules as the `accept` attribute, which the browser does not apply to dropped files. */
export declare function acceptsFile(file: {
    name: string;
    type: string;
}, accept: string | undefined): boolean;
/** "CSV, XLS or XLSX · Up to 10 MB" from `accept=".csv,.xls,.xlsx"` and `maxSize`; "… each" for several files. */
export declare function acceptHint(accept: string | undefined, maxSize: number | undefined, multiple?: boolean): string;
/** Split files into the ones `accept` and `maxSize` allow and a message for the rest. */
export declare function checkFiles(files: readonly File[], { accept, maxSize }: {
    accept?: string;
    maxSize?: number;
}): {
    ok: File[];
    problem: string | null;
};
export type FileDropTargetBaseProps = {
    /** The main line, e.g. "Drop CSV here". */
    label: ReactNode;
    /** The muted line under it, e.g. "CSV · Up to 1 MB". */
    description?: ReactNode;
    accept?: string;
    multiple?: boolean;
    disabled?: boolean;
    /** Files are being read: faded, and takes no more until they are done. */
    busy?: boolean;
    required?: boolean;
    invalid?: boolean;
    /** Files dropped or picked, before any `accept` or size check. */
    onFiles: (files: File[]) => void;
    /** Id of the file input, the control that takes focus. */
    id?: string;
    inputRef?: Ref<HTMLInputElement>;
    'aria-label'?: string;
    'aria-labelledby'?: string;
    'aria-describedby'?: string;
    className?: string;
};
/**
 * The Figma "File upload / Empty" drop area: a 58px dashed box with the upload icon, a 14/20 line and a
 * 12/20 muted line. A transparent file input covers it, so a click, or Enter and Space when focused, opens
 * the file picker; drops are handled on the box (with a highlight while dragging) so every browser behaves
 * the same and the picker's `accept` rules can be applied to dropped files too.
 */
export declare function FileDropTargetBase({ label, description, accept, multiple, disabled: off, busy, required, invalid, onFiles, id, inputRef, className, 'aria-label': ariaLabel, 'aria-labelledby': labelledBy, 'aria-describedby': describedBy, }: FileDropTargetBaseProps): import("react").JSX.Element;
//# sourceMappingURL=FileDropTargetBase.d.ts.map
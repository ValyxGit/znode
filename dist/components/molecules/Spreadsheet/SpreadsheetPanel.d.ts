import { type ComponentProps } from 'react';
import { Spreadsheet } from './Spreadsheet';
/** `src`, `fileName` and `format` of the file, and the wiring from `ctx.child('sheet')`. */
export type SpreadsheetPanelProps = ComponentProps<typeof Spreadsheet> & {
    open: boolean;
    onOpenChange: (open: boolean) => void;
};
/**
 * An Excel or CSV file in the side panel, as a read-only Spreadsheet with its own download. For composition: the
 * organism that shows the file's link opens it (FileAttachment, the tables). The sheet mounts only while the panel is
 * open, so the file is read when the user opens it; another `src` opens as a new panel. Selected
 * cells go to the host through `ctx.child`, as the organism's own `select` event.
 */
export declare function SpreadsheetPanel({ open, onOpenChange, ...sheet }: SpreadsheetPanelProps): import("react").JSX.Element;
//# sourceMappingURL=SpreadsheetPanel.d.ts.map
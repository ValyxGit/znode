import { useLayoutEffect, useRef, useState, type ComponentProps } from 'react';
import { SidePanel } from '@/components/atoms/SidePanel';
import { Spreadsheet } from './Spreadsheet';
import { rowsThatFit } from './gridSizes';

/** The sheet, with as many rows as the panel has room for when it opens. */
function PanelSheet(props: ComponentProps<typeof Spreadsheet>) {
  const room = useRef<HTMLDivElement>(null);
  const [visibleRows, setVisibleRows] = useState<number | null>(null);
  useLayoutEffect(() => setVisibleRows(rowsThatFit(room.current?.clientHeight ?? 0)), []);
  return (
    <div ref={room} className="h-full">
      {visibleRows !== null && <Spreadsheet {...props} visibleRows={visibleRows} allowAsk />}
    </div>
  );
}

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
export function SpreadsheetPanel({ open, onOpenChange, ...sheet }: SpreadsheetPanelProps) {
  return (
    <SidePanel key={sheet.src} open={open} onOpenChange={onOpenChange} label={sheet.fileName ?? 'Spreadsheet'}>
      <PanelSheet {...sheet} />
    </SidePanel>
  );
}

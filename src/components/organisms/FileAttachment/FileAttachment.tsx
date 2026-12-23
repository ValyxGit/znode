import { useLayoutEffect, useRef, useState, type ComponentProps } from 'react';
import { FileTileBase } from '@/components/atoms/FileTile';
import { SidePanel } from '@/components/atoms/SidePanel';
import { Spreadsheet, resolveFormat, rowsThatFit } from '@/components/molecules/Spreadsheet';
import { defineComponent } from '@/contract';
import { FileAttachmentPropsSchema, fileAttachmentMeta } from './FileAttachment.schema';

/** The sheet, with as many rows as the panel has room for when it opens. */
function PanelSheet(props: ComponentProps<typeof Spreadsheet>) {
  const room = useRef<HTMLDivElement>(null);
  const [visibleRows, setVisibleRows] = useState<number | null>(null);
  useLayoutEffect(() => setVisibleRows(rowsThatFit(room.current?.clientHeight ?? 0)), []);
  return (
    <div ref={room} className="h-full">
      {visibleRows !== null && <Spreadsheet {...props} visibleRows={visibleRows} />}
    </div>
  );
}

/**
 * A prepared or attached file: name, a short detail and, with `src`, a download. An .xlsx, .xls or .csv file with
 * `src` opens in a side panel as a read-only Spreadsheet with its own download; any other file only downloads.
 * `src` is a path on the API (its schema allows only Valyx's file route); the host puts its `baseUrl` in front.
 */
export const FileAttachment = defineComponent({
  name: 'FileAttachment',
  tier: 'organism',
  category: 'display',
  propsSchema: FileAttachmentPropsSchema,
  meta: fileAttachmentMeta,
  render: function FileAttachmentView({ props, ctx }) {
    const { name, details, appearance, src, baseUrl } = props;
    const [open, setOpen] = useState(false);
    const sheet = ctx.child('sheet');
    const url = src ? `${baseUrl ?? ''}${src}` : undefined;
    const opensAsSheet = Boolean(url) && resolveFormat({ fileName: name }) !== null;

    return (
      <>
        <FileTileBase
          name={name}
          details={details}
          appearance={appearance}
          downloadUrl={url}
          onOpen={opensAsSheet ? () => setOpen(true) : undefined}
        />
        {opensAsSheet && (
          // The panel's content mounts only while it is open, so the file is read when the user opens it.
          <SidePanel open={open} onOpenChange={setOpen} label={name}>
            <PanelSheet {...sheet} src={url} fileName={name} />
          </SidePanel>
        )}
      </>
    );
  },
});

import { useState } from 'react';
import { FileTileBase } from '@/components/atoms/FileTile';
import { SidePanel } from '@/components/atoms/SidePanel';
import { Spreadsheet, resolveFormat } from '@/components/molecules/Spreadsheet';
import { defineComponent } from '@/contract';
import { checkDownloadUrl } from '@/lib/links';
import { FileAttachmentPropsSchema, fileAttachmentMeta } from './FileAttachment.schema';

/**
 * A prepared or attached file: name, a short detail and an optional download. An .xlsx, .xls or .csv file with a
 * download opens in a side panel as a read-only Spreadsheet with its own download; any other file only downloads.
 */
export const FileAttachment = defineComponent({
  name: 'FileAttachment',
  tier: 'organism',
  category: 'display',
  propsSchema: FileAttachmentPropsSchema,
  meta: fileAttachmentMeta,
  // Any kind of link works, but one that would run a script (or isn't a URL) is invalid props: nothing is rendered.
  validateProps: checkDownloadUrl,
  render: function FileAttachmentView({ props, ctx }) {
    const { name, details, appearance, downloadUrl } = props;
    const [open, setOpen] = useState(false);
    const sheet = ctx.child('sheet');
    const opensAsSheet = Boolean(downloadUrl) && resolveFormat({ fileName: name }) !== null;

    return (
      <>
        <FileTileBase
          name={name}
          details={details}
          appearance={appearance}
          downloadUrl={downloadUrl}
          onOpen={opensAsSheet ? () => setOpen(true) : undefined}
        />
        {opensAsSheet && (
          // The panel's content mounts only while it is open, so the file is read when the user opens it.
          <SidePanel open={open} onOpenChange={setOpen} label={name}>
            <Spreadsheet {...sheet} src={downloadUrl} fileName={name} />
          </SidePanel>
        )}
      </>
    );
  },
});

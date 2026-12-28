import { useState } from 'react';
import { FileTileBase } from '@/components/atoms/FileTile';
import { SpreadsheetPanel } from '@/components/molecules/Spreadsheet';
import { defineComponent } from '@/contract';
import { resolveFormat } from '@/lib/spreadsheetFormat';
import { FileAttachmentPropsSchema, fileAttachmentMeta } from './FileAttachment.schema';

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
          <SpreadsheetPanel {...ctx.child('sheet')} open={open} onOpenChange={setOpen} src={url} fileName={name} />
        )}
      </>
    );
  },
});

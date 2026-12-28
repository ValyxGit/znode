import { useState } from 'react';
import { DataTableSection, type DataTableFile } from '@/components/molecules/DataTableBase';
import { SpreadsheetPanel } from '@/components/molecules/Spreadsheet';
import { defineComponent } from '@/contract';
import { DataTablePropsSchema, dataTableMeta } from './DataTable.schema';

/**
 * A read-only table. A cell with `href` downloads its file; with `isPreviewable`, an Excel or CSV file opens in a side
 * panel instead, as in FileAttachment.
 */
export const DataTable = defineComponent({
  name: 'DataTable',
  tier: 'organism',
  category: 'display',
  propsSchema: DataTablePropsSchema,
  meta: dataTableMeta,
  render: function DataTableView({ props, ctx }) {
    const { baseUrl, ...table } = props;
    const [file, setFile] = useState<DataTableFile | null>(null);
    return (
      <>
        <DataTableSection {...table} fileBaseUrl={baseUrl} onPreviewFile={setFile} />
        <SpreadsheetPanel
          {...ctx.child('sheet')}
          open={file !== null}
          onOpenChange={() => setFile(null)}
          src={file?.url}
          fileName={file?.name}
          format={file?.format}
        />
      </>
    );
  },
});

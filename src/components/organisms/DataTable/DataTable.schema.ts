import { Type, type Static } from '@sinclair/typebox';
import { FileBaseUrlSchema, dataTableProps } from '@/components/molecules/DataTableBase';
import { displayProps, type ComponentMeta } from '@/contract';

export const DataTablePropsSchema = displayProps({ ...dataTableProps, baseUrl: Type.Optional(FileBaseUrlSchema) });

export type DataTableProps = Static<typeof DataTablePropsSchema>;

export const dataTableMeta: ComponentMeta = {
  description:
    'A read-only table of records with a heading, optional muted second lines, status badges and links to files. An Excel or CSV file can open in a side panel.',
  whenToUse:
    'Showing the records behind a result so the user can check them, e.g. the invoices a total was built from, or a list of files with their details: put `href` on the cell with the file name. For searching and filtering, use ResultsTable.',
  whenNotToUse:
    'Not when the user needs to search, filter or open rows (ResultsTable). Not for cells the user should edit (Spreadsheet). Not for one file on its own (FileAttachment).',
  llm: true,
};

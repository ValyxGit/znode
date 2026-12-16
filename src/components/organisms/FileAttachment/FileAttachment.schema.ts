import { Type, type Static } from '@sinclair/typebox';
import { displayProps, hostSupplied, type ComponentMeta } from '@/contract';

export const FileAttachmentPropsSchema = displayProps({
  name: Type.String({
    minLength: 1,
    description: 'File name with its extension, e.g. "project-data.csv". The extension decides how it opens.',
  }),
  details: Type.Optional(Type.String({ description: 'Muted text beside the name, e.g. "12 records" or "37 B".' })),
  appearance: Type.Optional(
    Type.Union([Type.Literal('tile'), Type.Literal('chip')], {
      description: '"tile" (default): a card with an icon and the details under the name. "chip": one compact line.',
    }),
  ),
  downloadUrl: Type.Optional(
    Type.String({
      ...hostSupplied,
      description:
        'Adds a download button. An .xlsx, .xls or .csv file with one also opens as a spreadsheet in a side panel. Filled by the host.',
    }),
  ),
});

export type FileAttachmentProps = Static<typeof FileAttachmentPropsSchema>;

export const fileAttachmentMeta: ComponentMeta = {
  description:
    'A file the agent prepared or the user attached: icon, name and a short detail such as a record count. An Excel or CSV file opens in a side panel as a spreadsheet, with its download; any other file only downloads.',
  whenToUse:
    'Showing a file as an output, e.g. "project-data.csv · 12 records" ready to open or download. Give `name` its real extension. To ask the user for a file, use FileUpload.',
  whenNotToUse:
    'Not for asking the user for a file (FileUpload). Not for a sheet the user should check or edit in the card itself (Spreadsheet).',
  llm: true,
};

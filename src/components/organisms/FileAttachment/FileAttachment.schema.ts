import { Type, type Static } from '@sinclair/typebox';
import { UPLOAD_BASE_PATTERN } from '@/components/atoms/FileDropTarget';
import { displayProps, hostSupplied, type ComponentMeta } from '@/contract';

/**
 * The only link a FileAttachment takes: Valyx's file route on its own API, as a path. The model can write cards, so
 * the pattern is what stops it putting any other link (another host, a script) in front of the user.
 */
export const FILE_SRC_PATTERN = '^/aiWorkflow/documents/file\\?documentRef=\\S+$';

export const FileAttachmentPropsSchema = displayProps({
  name: Type.String({
    minLength: 1,
    description: 'File name with its extension, e.g. "seller-ledger.xlsx". The extension decides how it opens.',
  }),
  details: Type.Optional(
    Type.String({ description: 'Muted text beside the name, e.g. "1,204 rows" or the file size "37 KB".' }),
  ),
  appearance: Type.Optional(
    Type.Union([Type.Literal('tile'), Type.Literal('chip')], {
      description: '"tile" (default): a card with an icon and the details under the name. "chip": one compact line.',
    }),
  ),
  src: Type.Optional(
    Type.String({
      pattern: FILE_SRC_PATTERN,
      maxLength: 2048,
      description:
        'Link to the file, exactly as given to you: "/aiWorkflow/documents/file?documentRef=<reference, URL-encoded>". An .xlsx, .xls or .csv file opens from it as a spreadsheet in a side panel; any file downloads from it. Never another link. Without it the file only shows its name and details.',
    }),
  ),
  baseUrl: Type.Optional(
    Type.String({
      ...hostSupplied,
      pattern: UPLOAD_BASE_PATTERN,
      maxLength: 200,
      description: 'Origin of the API, set by the host and put in front of `src`. Leave out for the page origin.',
    }),
  ),
});

export type FileAttachmentProps = Static<typeof FileAttachmentPropsSchema>;

export const fileAttachmentMeta: ComponentMeta = {
  description:
    'A file the agent prepared or the user attached: icon, name and a short detail such as a row count. With `src`, an Excel or CSV file opens in a side panel as a spreadsheet, with its download; any other file downloads.',
  whenToUse:
    'Showing a file as an output, e.g. "seller-ledger.xlsx · 1,204 rows" ready to open or download. Give `name` its real extension, and copy `src` exactly from the file details you were given; never invent one. To ask the user for a file, use FileUpload.',
  whenNotToUse:
    'Not for asking the user for a file (FileUpload). Not for a sheet the user should check or edit in the card itself (Spreadsheet).',
  llm: true,
};

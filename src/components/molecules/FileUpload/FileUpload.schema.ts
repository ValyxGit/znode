import { Type, type Static } from '@sinclair/typebox';
import { FileItemSchema } from '@/components/atoms/FileDropTarget';
import { fieldProps, hostSupplied, type ComponentMeta } from '@/contract';

/** One chosen file; the same shape FileDropTarget sends. */
export const FileUploadItemSchema = FileItemSchema;

/** The chosen files. A single-file upload holds at most one. */
export const FileUploadValueSchema = Type.Array(FileUploadItemSchema);

export const FileUploadPropsSchema = fieldProps(FileUploadValueSchema, {
  accept: Type.Optional(
    Type.String({ description: 'Comma-separated extensions or MIME types, e.g. ".csv,.xlsx" or "application/pdf".' }),
  ),
  allowMultiple: Type.Optional(Type.Boolean({ description: 'Allow more than one file.' })),
  maxSize: Type.Optional(Type.Integer({ minimum: 1, description: 'Largest file in bytes.' })),
  dropLabel: Type.Optional(
    Type.String({ description: 'Text in the drop area. Default "Drop a file here or browse".' }),
  ),
  dropDescription: Type.Optional(
    Type.String({
      description: 'Muted line under it. Default: the accepted types and size limit, e.g. "CSV up to 1 MB".',
    }),
  ),
  replaceLabel: Type.Optional(Type.String({ description: 'Replace button of a single file. Default "Replace file".' })),
  validation: Type.Optional(
    Type.Object(
      {
        status: Type.Union([Type.Literal('valid'), Type.Literal('invalid')]),
        message: Type.String({ description: 'e.g. "CSV validated" or "Row 4 has no amount".' }),
        details: Type.Optional(Type.String({ description: 'Shown under the file name, e.g. "12 records".' })),
      },
      {
        ...hostSupplied,
        additionalProperties: false,
        description: 'Result of the host checking the chosen file. znode only shows it.',
      },
    ),
  ),
});

export type FileUploadProps = Static<typeof FileUploadPropsSchema>;
export type FileUploadItem = Static<typeof FileUploadItemSchema>;

export const fileUploadMeta: ComponentMeta = {
  description:
    'A drop area for files. The chosen files are sent up as data (name, size, type and the File); the host uploads them.',
  whenToUse: 'Asking the user for a document: a bank statement, an invoice, a ledger export.',
  llm: true,
};

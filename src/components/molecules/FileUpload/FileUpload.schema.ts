import { Type, type Static } from '@sinclair/typebox';
import { FileItemSchema, UploadSchema } from '@/components/atoms/FileDropTarget';
import { fieldProps, hostSupplied, type ComponentMeta } from '@/contract';

/** One chosen file; the same shape FileDropTarget sends. */
export const FileUploadItemSchema = FileItemSchema;

/** The chosen files. A single-file upload holds at most one. */
export const FileUploadValueSchema = Type.Array(FileUploadItemSchema);

export const FileUploadPropsSchema = fieldProps(FileUploadValueSchema, {
  accept: Type.String({
    minLength: 1,
    description:
      'Comma-separated extensions or MIME types the user may pick, e.g. ".csv,.xlsx,.xls" or "application/pdf". Required: other files are rejected.',
  }),
  allowMultiple: Type.Optional(
    Type.Boolean({
      description: 'true: the user may add several files. Default false: one file, and a new one replaces it.',
    }),
  ),
  maxSize: Type.Optional(
    Type.Integer({
      minimum: 1,
      description: 'Largest file in bytes (1 MB = 1048576, so 15 MB = 15728640). Set it whenever you know the limit.',
    }),
  ),
  dropLabel: Type.Optional(
    Type.String({
      description:
        'Text in the drop area. Default "Drop a file here or browse", or "Drop files here or browse" with `allowMultiple`.',
    }),
  ),
  dropDescription: Type.Optional(
    Type.String({
      description:
        'Muted line under it. Default: the accepted types and size limit, e.g. "CSV, XLS or XLSX · Up to 10 MB".',
    }),
  ),
  replaceLabel: Type.Optional(
    Type.String({
      description: 'Text in the drop area once a single file is chosen, e.g. "Replace CSV". Default: `dropLabel`.',
    }),
  ),
  upload: Type.Optional(UploadSchema),
  validation: Type.Optional(
    Type.Object(
      {
        status: Type.Union([Type.Literal('valid'), Type.Literal('invalid')]),
        message: Type.String({ description: 'e.g. "CSV validated" or "Row 4 has no amount".' }),
        details: Type.Optional(Type.String({ description: 'Shown beside the file name, e.g. "12 records".' })),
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
    'A drop area for files. Each chosen file is uploaded at once to `upload` and sent up as `{ name, size, type, id }`.',
  whenToUse:
    'Asking the user for a document: a bank statement, an invoice, a ledger export. One FileUpload per document, so a seller\'s and a buyer\'s ledger are two fields. Put the allowed types in `accept` and the size limit in `maxSize`; the drop area shows them (e.g. "XLSX, XLS or CSV · Up to 15 MB") and rejects other files, so do not repeat them in `label` or your message. Copy `upload` exactly from the upload details you were given for the field; never invent a path.',
  whenNotToUse:
    'Not for showing a file you produced (FileAttachment). Not for two documents in one field: use one FileUpload each. Set `allowMultiple` only when one request can take several files, e.g. supporting invoices.',
  answer:
    'The uploaded files as `[{ "name", "size", "type", "id" }]`, where `id` is the stored document. You never handle their contents.',
  width: 'compact',
  llm: true,
};

import { Type, type Static } from '@sinclair/typebox';
import { fieldProps, type ComponentMeta } from '@/contract';

export const FileUploadItemSchema = Type.Object(
  {
    name: Type.String({ minLength: 1 }),
    size: Type.Integer({ minimum: 0, description: 'Bytes.' }),
    type: Type.String({ description: 'MIME type; "" when the browser does not know it.' }),
    file: Type.Optional(
      Type.Any({ description: 'The browser File object, set for files picked in this card. The host uploads it.' }),
    ),
  },
  { additionalProperties: false },
);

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
});

export type FileUploadProps = Static<typeof FileUploadPropsSchema>;
export type FileUploadItem = Static<typeof FileUploadItemSchema>;

export const fileUploadMeta: ComponentMeta = {
  description:
    'A drop area for files. The chosen files are sent up as data (name, size, type and the File); the host uploads them.',
  whenToUse: 'Asking the user for a document: a bank statement, an invoice, a ledger export.',
  llm: true,
};

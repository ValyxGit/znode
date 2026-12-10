import { Type, type Static } from '@sinclair/typebox';
import { fieldProps, type ComponentMeta } from '@/contract';

/** One chosen file, as data. Shared with FileUpload. */
export const FileItemSchema = Type.Object(
  {
    name: Type.String({ minLength: 1, description: 'File name with its extension, e.g. "seller-ledger.xlsx".' }),
    size: Type.Integer({ minimum: 0, description: 'Bytes.' }),
    type: Type.String({ description: 'MIME type; "" when the browser does not know it.' }),
    file: Type.Optional(
      Type.Any({ description: 'The browser File object, set for files picked in this card. The host uploads it.' }),
    ),
  },
  { additionalProperties: false },
);

/** The chosen files. Without `allowMultiple` it holds at most one. */
export const FileDropTargetValueSchema = Type.Array(FileItemSchema);

export const FileDropTargetPropsSchema = fieldProps(FileDropTargetValueSchema, {
  accept: Type.Optional(
    Type.String({ description: 'Comma-separated extensions or MIME types, e.g. ".csv,.xlsx" or "application/pdf".' }),
  ),
  allowMultiple: Type.Optional(Type.Boolean({ description: 'Allow more than one file.' })),
  maxSize: Type.Optional(Type.Integer({ minimum: 1, description: 'Largest file in bytes.' })),
});

export type FileDropTargetProps = Static<typeof FileDropTargetPropsSchema>;
export type FileItem = Static<typeof FileItemSchema>;

export const fileDropTargetMeta: ComponentMeta = {
  description:
    'A dashed drop area: drop files on it, or click it (or press Enter) to browse. `label` is its text, `description` the muted line under it.',
  whenToUse: 'A bare drop area with no file list or replace button. To ask for a document with those, use FileUpload.',
  llm: false,
};

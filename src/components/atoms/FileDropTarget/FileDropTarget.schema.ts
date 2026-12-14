import { Type, type Static } from '@sinclair/typebox';
import { fieldProps, hostSupplied, type ComponentMeta } from '@/contract';

/** One chosen file, as data. Shared with FileUpload. */
export const FileItemSchema = Type.Object(
  {
    name: Type.String({ minLength: 1, description: 'File name with its extension, e.g. "seller-ledger.xlsx".' }),
    size: Type.Integer({ minimum: 0, description: 'Bytes.' }),
    type: Type.String({ description: 'MIME type; "" when the browser does not know it.' }),
    id: Type.Optional(
      Type.String({
        minLength: 1,
        description:
          'Id the upload API returned for the file. Set once an `upload` has finished; missing while it runs.',
      }),
    ),
    file: Type.Optional(
      Type.Any({
        description:
          'The browser File object, set for files picked in this card when there is no `upload` to send it to.',
      }),
    ),
  },
  { additionalProperties: false },
);

/** An absolute path of letters, digits, `_`, `-` and `/`, e.g. "/aiWorkflow/documents/upload". */
export const UPLOAD_PATH_PATTERN = '^/[A-Za-z0-9_-]+(/[A-Za-z0-9_-]+)*$';

/** An http(s) origin, optionally with a path, and no trailing slash, e.g. "https://stage-api.valyx.com". */
export const UPLOAD_BASE_PATTERN = '^https?://[A-Za-z0-9.-]+(:[0-9]+)?(/[A-Za-z0-9_-]+)*$';

/** A request header name: letters, digits and `-`, e.g. "X-Valyx-CSRF-Token". */
export const UPLOAD_HEADER_NAME_PATTERN = '^[A-Za-z0-9-]+$';

/** A request header value: printable ASCII only, so no line breaks and nothing `fetch` would refuse. */
export const UPLOAD_HEADER_VALUE_PATTERN = '^[\\x20-\\x7E]*$';

/**
 * Where picked files go. With it the component sends each file as soon as it is picked (multipart field `file`, with
 * the user's cookies and the host's `headers`) and keeps only `{ name, size, type, id }` in its value; the host never
 * handles the file.
 */
export const UploadSchema = Type.Object(
  {
    href: Type.String({
      // A path on Valyx's own API only: no scheme or host, no "..", no query. The host supplies `baseUrl`.
      pattern: UPLOAD_PATH_PATTERN,
      maxLength: 200,
      description:
        'Path of the upload API on the Valyx backend, exactly as given to you, e.g. "/aiWorkflow/documents/upload". Never a full URL.',
    }),
    method: Type.Optional(
      Type.Union([Type.Literal('POST'), Type.Literal('PUT')], { description: 'HTTP method. Default "POST".' }),
    ),
    baseUrl: Type.Optional(
      Type.String({
        ...hostSupplied,
        pattern: UPLOAD_BASE_PATTERN,
        maxLength: 200,
        description: 'Origin of the API, set by the host and put in front of `href`. Leave out for the page origin.',
      }),
    ),
    headers: Type.Optional(
      Type.Record(
        Type.String({ pattern: UPLOAD_HEADER_NAME_PATTERN }),
        Type.String({ pattern: UPLOAD_HEADER_VALUE_PATTERN, maxLength: 4096 }),
        {
          ...hostSupplied,
          additionalProperties: false,
          maxProperties: 10,
          description:
            'Request headers the host adds to each upload, e.g. its CSRF token. Content-Type is never sent from here: the browser sets it, with the multipart boundary.',
        },
      ),
    ),
  },
  {
    additionalProperties: false,
    description:
      'Where each picked file is uploaded. Set it on every FileUpload, from the upload details you were given for that field.',
  },
);

/** The chosen files. Without `allowMultiple` it holds at most one. */
export const FileDropTargetValueSchema = Type.Array(FileItemSchema);

export const FileDropTargetPropsSchema = fieldProps(FileDropTargetValueSchema, {
  accept: Type.Optional(
    Type.String({ description: 'Comma-separated extensions or MIME types, e.g. ".csv,.xlsx" or "application/pdf".' }),
  ),
  allowMultiple: Type.Optional(Type.Boolean({ description: 'Allow more than one file.' })),
  maxSize: Type.Optional(Type.Integer({ minimum: 1, description: 'Largest file in bytes.' })),
  upload: Type.Optional(UploadSchema),
});

export type FileDropTargetProps = Static<typeof FileDropTargetPropsSchema>;
export type FileItem = Static<typeof FileItemSchema>;
export type UploadTarget = Static<typeof UploadSchema>;

export const fileDropTargetMeta: ComponentMeta = {
  description:
    'A dashed drop area: drop files on it, or click it (or press Enter) to browse. `label` is its text, `description` the muted line under it.',
  whenToUse: 'A bare drop area with no file list or replace button. To ask for a document with those, use FileUpload.',
  llm: false,
};

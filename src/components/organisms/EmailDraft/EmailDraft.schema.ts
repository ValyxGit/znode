import { Type, type Static } from '@sinclair/typebox';
import { OptionSchema, fieldProps, hostSupplied, type ComponentMeta } from '@/contract';
import { RecipientSchema } from '@/components/molecules/RecipientInput';
import { VariableSchema } from '@/components/molecules/RichTextEditor';

/** Email addresses, or `recipientRoles` values. */
const Emails = (description: string) => Type.Array(RecipientSchema, { uniqueItems: true, description });

const Html = (description: string) => Type.String({ description });

/** One recipient's own version of a shared email, made with "Edit this email". */
const OverrideSchema = Type.Object(
  { subject: Type.String(), message: Html('HTML, variables already filled in.') },
  { additionalProperties: false },
);

/** The draft as the user leaves it. The host sends it. */
export const EmailDraftValueSchema = Type.Object(
  {
    to: Emails('Recipients. Left empty for a shared email: `recipients` says who gets it.'),
    cc: Type.Optional(Emails('Copied recipients.')),
    bcc: Type.Optional(Emails('Blind-copied recipients.')),
    subject: Type.String({ description: 'May hold `{{variable}}` names in a shared email.' }),
    message: Html(
      'The body as HTML: paragraphs, line breaks, bold, italic, underline, lists and links. Plain text with blank lines between paragraphs is accepted too. A variable is written `{{name}}`.',
    ),
    attachments: Type.Optional(
      Type.Array(Type.String(), { description: '`value`s of the attachments the user kept. Default: all of them.' }),
    ),
    improve: Type.Optional(
      Type.String({
        description:
          'Set when the user picks an Improve option (its `value`). The host rewrites the draft and sends it back as `revision`; the field is then cleared.',
      }),
    ),
    overrides: Type.Optional(
      Type.Record(Type.String(), OverrideSchema, {
        description: 'Shared email only: recipients (by `value`) whose email the user edited on its own.',
      }),
    ),
  },
  { additionalProperties: false },
);

export const ImproveOptionSchema = Type.Object(
  {
    value: Type.String({ minLength: 1, description: 'Sent back as `improve`, e.g. "shorten".' }),
    label: Type.String({ minLength: 1, description: 'Menu text, e.g. "Shorten".' }),
    icon: Type.Optional(
      Type.Union(
        [Type.Literal('shorten'), Type.Literal('rewrite'), Type.Literal('professional'), Type.Literal('magic')],
        {
          description: 'Default "magic".',
        },
      ),
    ),
  },
  { additionalProperties: false },
);

export const AttachmentSchema = Type.Object(
  {
    value: Type.String({ minLength: 1, description: 'Identifies the attachment, e.g. a document id.' }),
    name: Type.String({ minLength: 1, description: 'File name, e.g. "Project brief.pdf".' }),
    details: Type.Optional(Type.String({ description: 'Muted text after the name, e.g. "240 KB".' })),
    downloadUrl: Type.Optional(Type.String({ ...hostSupplied, description: 'Filled by the host.' })),
  },
  { additionalProperties: false },
);

export const SharedRecipientSchema = Type.Object(
  {
    value: Type.String({ minLength: 1 }),
    label: Type.String({ minLength: 1, description: 'Name, e.g. "Juniper Studio".' }),
    email: Type.String({ format: 'email' }),
    values: Type.Record(Type.String(), Type.String(), {
      description: 'What each variable becomes for this recipient, by variable `value`.',
    }),
  },
  { additionalProperties: false },
);

export const EmailDraftPropsSchema = fieldProps(EmailDraftValueSchema, {
  contactOptions: Type.Optional(
    Type.Array(OptionSchema, {
      description: 'Contacts suggested while typing an address: `value` is the email address, `label` the name.',
    }),
  ),
  improveOptions: Type.Optional(
    Type.Array(ImproveOptionSchema, {
      minItems: 1,
      description: 'Ways the host can rewrite the draft, offered under the sparkle button, e.g. Shorten, Rewrite.',
    }),
  ),
  revision: Type.Optional(
    Type.Object(
      {
        id: Type.String({ minLength: 1, description: 'Changes with every new revision.' }),
        message: Html('The rewritten body.'),
        subject: Type.Optional(Type.String()),
      },
      {
        ...hostSupplied,
        additionalProperties: false,
        description:
          'Filled by the host after an `improve` request. When `id` changes the draft is replaced; the user can undo it (Ctrl+Z).',
      },
    ),
  ),
  attachments: Type.Optional(
    Type.Array(AttachmentSchema, { description: 'Files the email carries. The user can remove them.' }),
  ),
  variables: Type.Optional(
    Type.Array(VariableSchema, {
      description: 'Placeholders for a shared email, inserted by typing "/" in the body, e.g. Recipient name.',
    }),
  ),
  recipients: Type.Optional(
    Type.Array(SharedRecipientSchema, {
      ...hostSupplied,
      minItems: 1,
      description:
        'Filled by the host. Makes this a shared email: one draft, sent to each recipient with the variables filled in.',
    }),
  ),
  recipientRoles: Type.Optional(
    Type.Array(OptionSchema, {
      maxItems: 20,
      description:
        'Contact roles offered in To, Cc and Bcc, e.g. "Primary billing contact". The value then holds the role `value`; the host resolves it when it sends.',
    }),
  ),
  recipientsLabel: Type.Optional(
    Type.String({ description: 'Shared email: who it goes to, shown in the To line. Default "Each recipient".' }),
  ),
});

export type EmailDraftProps = Static<typeof EmailDraftPropsSchema>;
export type EmailDraftValue = Static<typeof EmailDraftValueSchema>;

export const emailDraftMeta: ComponentMeta = {
  description:
    'An editable email: To with Cc/Bcc, subject and a formatted body, with attachments, an Improve menu and, for a shared email, variables and a per-recipient preview. The host sends it.',
  whenToUse:
    'The agent has drafted an email (a payment reminder, a query to a vendor, one note to many clients) and the user should check and edit it before it goes out.',
  whenNotToUse:
    'Not for quoting an email the user received (EmailMessage). Not for formatted text that is not an email (RichTextEditor).',
  answer:
    'The whole email as edited: `to`, `cc`, `bcc`, `subject`, `message` (HTML) and the kept `attachments`. When `improve` is set, the user asked the host to rewrite the draft with that option; nothing is sent yet.',
  llm: true,
};

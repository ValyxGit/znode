import { Type, type Static } from '@sinclair/typebox';
import { fieldProps, hostSupplied, type ComponentMeta } from '@/contract';

export const RichTextEditorValueSchema = Type.String({
  description:
    'The text as HTML: paragraphs, line breaks, bold, italic, underline, lists and links only. A variable is written `{{name}}`.',
});

/** A placeholder the host fills per recipient, e.g. `{{project}}`. */
export const VariableSchema = Type.Object(
  {
    value: Type.String({
      pattern: '^[A-Za-z0-9_.-]+$',
      description: 'Name written into the text as `{{value}}`. Letters, digits, "_", "." and "-".',
    }),
    label: Type.String({ minLength: 1, description: 'Shown in the menu and on the chip, e.g. "Recipient name".' }),
  },
  { additionalProperties: false },
);

export const RichTextEditorPropsSchema = fieldProps(RichTextEditorValueSchema, {
  placeholder: Type.Optional(Type.String({ description: 'Text shown while the editor is empty.' })),
  variables: Type.Optional(
    Type.Array(VariableSchema, {
      description: 'Placeholders the user can insert by typing "/". They show as chips such as {{Recipient name}}.',
    }),
  ),
  appearance: Type.Optional(
    Type.Union([Type.Literal('boxed'), Type.Literal('plain')], {
      description:
        '`boxed` (default): the label above a bordered editor. `plain`: no border and no visible label, for the body of a larger form such as EmailDraft.',
    }),
  ),
  revision: Type.Optional(
    Type.Object(
      {
        id: Type.String({ minLength: 1, description: 'Changes with every new revision.' }),
        value: RichTextEditorValueSchema,
      },
      {
        ...hostSupplied,
        additionalProperties: false,
        description:
          'Filled by the host. When `id` changes, `value` replaces the text as one step the user can undo (Ctrl+Z).',
      },
    ),
  ),
});

export type RichTextEditorProps = Static<typeof RichTextEditorPropsSchema>;
export type Variable = Static<typeof VariableSchema>;

export const richTextEditorMeta: ComponentMeta = {
  description:
    'A text editor with a formatting toolbar (bold, italic, underline, lists, link). Typing "/" inserts a variable when variables are given.',
  whenToUse:
    'The user writes or edits formatted text: an email body, a note to a client. Use Input or Textarea for plain text.',
  whenNotToUse: 'Not for plain text (Textarea, Input). Not for a whole email with recipients (EmailDraft).',
  answer:
    'The text as HTML: paragraphs, line breaks, bold, italic, underline, lists and links. A variable is written `{{name}}`.',
  llm: true,
};

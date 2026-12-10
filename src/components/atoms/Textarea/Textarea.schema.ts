import { Type, type Static } from '@sinclair/typebox';
import { fieldProps, type ComponentMeta } from '@/contract';

export const TextareaValueSchema = Type.String();

export const TextareaPropsSchema = fieldProps(TextareaValueSchema, {
  placeholder: Type.Optional(
    Type.String({
      description: 'Example shown while the field is empty, e.g. "e.g. Priya Sharma". It is not an answer.',
    }),
  ),
  maxLength: Type.Optional(
    Type.Integer({ minimum: 1, description: 'Most characters allowed. The field stops there.' }),
  ),
  rows: Type.Optional(Type.Integer({ minimum: 2, maximum: 20, description: 'Visible lines. Default 4.' })),
});

export type TextareaProps = Static<typeof TextareaPropsSchema>;

export const textareaMeta: ComponentMeta = {
  description: 'A multi-line text box.',
  whenToUse: 'A longer free-text answer, such as a note, a reason or instructions. Use Input for one line.',
  whenNotToUse: 'Not for one line (Input). Not for formatted text (RichTextEditor).',
  answer: 'The text the user typed.',
  llm: true,
};

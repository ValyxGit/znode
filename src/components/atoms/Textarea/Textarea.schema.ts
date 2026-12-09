import { Type, type Static } from '@sinclair/typebox';
import { fieldProps, type ComponentMeta } from '@/contract';

export const TextareaValueSchema = Type.String();

export const TextareaPropsSchema = fieldProps(TextareaValueSchema, {
  placeholder: Type.Optional(Type.String()),
  maxLength: Type.Optional(Type.Integer({ minimum: 1 })),
  rows: Type.Optional(Type.Integer({ minimum: 2, maximum: 20, description: 'Visible lines. Default 4.' })),
});

export type TextareaProps = Static<typeof TextareaPropsSchema>;

export const textareaMeta: ComponentMeta = {
  description: 'A multi-line text box.',
  whenToUse: 'A longer free-text answer, such as a note, a reason or instructions. Use Input for one line.',
  llm: true,
};

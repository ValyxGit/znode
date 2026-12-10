import { Type, type Static } from '@sinclair/typebox';
import { fieldProps, type ComponentMeta } from '@/contract';

export const InputValueSchema = Type.String();

export const InputPropsSchema = fieldProps(InputValueSchema, {
  inputType: Type.Optional(
    Type.Union(
      [
        Type.Literal('text'),
        Type.Literal('email'),
        Type.Literal('number'),
        Type.Literal('tel'),
        Type.Literal('url'),
        Type.Literal('time'),
      ],
      {
        description:
          'Default "text". "email" and "number" also check the value. "time" is a 24-hour time picker; its value is "HH:mm", e.g. "09:30".',
      },
    ),
  ),
  placeholder: Type.Optional(Type.String()),
  maxLength: Type.Optional(Type.Integer({ minimum: 1 })),
});

export type InputProps = Static<typeof InputPropsSchema>;

export const inputMeta: ComponentMeta = {
  description: 'A one-line text box.',
  whenToUse:
    'A short free-text answer: a name, an email address, an amount, a time of day. Use Textarea for longer text.',
  llm: true,
};

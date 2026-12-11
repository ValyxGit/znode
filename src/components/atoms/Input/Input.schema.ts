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
  placeholder: Type.Optional(
    Type.String({
      description: 'Example shown while the field is empty, e.g. "e.g. Priya Sharma". It is not an answer.',
    }),
  ),
  maxLength: Type.Optional(
    Type.Integer({ minimum: 1, description: 'Most characters allowed. The field stops there.' }),
  ),
});

export type InputProps = Static<typeof InputPropsSchema>;

export const inputMeta: ComponentMeta = {
  description: 'A one-line text box.',
  whenToUse: 'A short free-text answer: a name, an email address, an amount, a time of day.',
  whenNotToUse:
    'Not for dates (DateField, DateRangeFields). Not for files (FileUpload). Not for a choice from known options (Select, SingleSelect). Not for passwords (ConnectionForm) or codes (VerificationCode). Not for longer text (Textarea).',
  answer: 'The text the user typed.',
  width: 'compact',
  llm: true,
};

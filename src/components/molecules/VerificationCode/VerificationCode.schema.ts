import { Type, type Static } from '@sinclair/typebox';
import { fieldProps, hostSupplied, sensitive, type ComponentMeta } from '@/contract';

export const VerificationCodeValueSchema = Type.String({ ...sensitive, description: 'The code the user typed.' });

export const VerificationCodePropsSchema = fieldProps(VerificationCodeValueSchema, {
  challenge: Type.Optional(
    Type.String({
      ...hostSupplied,
      minLength: 1,
      description:
        'Text the portal shows with the request, e.g. the reference "K7M4P", in a grey box before the field. Filled by the host.',
    }),
  ),
  placeholder: Type.Optional(Type.String({ description: 'Default "Enter code".' })),
  length: Type.Optional(
    Type.Integer({
      minimum: 1,
      maximum: 12,
      description: 'Exact number of characters, when the code has a fixed length.',
    }),
  ),
  numeric: Type.Optional(Type.Boolean({ description: 'Digits only: shows the number keypad on phones.' })),
});

export type VerificationCodeProps = Static<typeof VerificationCodePropsSchema>;

export const verificationCodeMeta: ComponentMeta = {
  description: 'One field for a one-time or verification code, optionally beside the reference the portal shows.',
  whenToUse:
    'A portal or bank sent the user a code (SMS, email, authenticator) that the agent needs to finish signing in or to confirm an action.',
  whenNotToUse: 'Not for a password (ConnectionForm). Not for any other text (Input).',
  answer: 'The code the user typed. It is sensitive, so the host keeps it from you.',
  llm: true,
};

import { Type, type Static } from '@sinclair/typebox';
import { displayProps, type ComponentMeta } from '@/contract';

export const EmailMessagePropsSchema = displayProps({
  subject: Type.String({ minLength: 1, description: 'The subject line, e.g. "Re: Payment follow-up for INV-2041".' }),
  senderName: Type.Optional(Type.String({ description: 'Who sent it, e.g. "Priya Sharma".' })),
  senderEmail: Type.Optional(Type.String({ description: 'Their address.' })),
  received: Type.Optional(Type.String({ description: 'When it arrived, as shown, e.g. "12 Aug 2026, 10:42".' })),
  message: Type.String({ description: 'The plain-text body. Line breaks are kept.' }),
});

export type EmailMessageProps = Static<typeof EmailMessagePropsSchema>;

export const emailMessageMeta: ComponentMeta = {
  description: 'A received email shown as it arrived: the subject, a muted sender and time line, and the body.',
  whenToUse:
    'Quoting a reply the user should act on, e.g. a customer promising a payment date. To write an email use EmailDraft.',
  whenNotToUse: 'Not for an email the user should write or edit (EmailDraft).',
  llm: true,
};

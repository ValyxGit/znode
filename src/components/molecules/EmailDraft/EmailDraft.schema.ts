import { Type, type Static } from '@sinclair/typebox';
import { OptionSchema, fieldProps, type ComponentMeta } from '@/contract';

/** The draft as the user leaves it. `recipient` is a `recipientOptions` value, or "" when none is chosen. */
export const EmailDraftValueSchema = Type.Object(
  { recipient: Type.String(), subject: Type.String(), message: Type.String() },
  { additionalProperties: false },
);

export const EmailDraftPropsSchema = fieldProps(EmailDraftValueSchema, {
  recipientOptions: Type.Array(OptionSchema, { minItems: 1, description: 'Contacts the email can go to.' }),
  tags: Type.Optional(
    Type.Array(Type.String({ minLength: 1 }), {
      description: 'Short chips above the draft, e.g. the invoice numbers the email covers.',
    }),
  ),
});

export type EmailDraftProps = Static<typeof EmailDraftPropsSchema>;
export type EmailDraftValue = Static<typeof EmailDraftValueSchema>;

export const emailDraftMeta: ComponentMeta = {
  description:
    'An editable email in one bordered box: a "To" contact picker and a subject line above the message. The host sends it.',
  whenToUse:
    'The agent has drafted an email (a payment reminder, a query to a vendor) and the user should check and edit it before it goes out.',
  llm: true,
};

import { Type, type Static } from '@sinclair/typebox';
import { OptionSchema, fieldProps, type ComponentMeta } from '@/contract';

/** An email address, or the `value` of one of `roles` (no "@" or spaces). */
export const RecipientSchema = Type.Union([
  Type.String({ format: 'email' }),
  Type.String({ pattern: '^[^@\\s]+$', description: 'The `value` of one of `roles`.' }),
]);

export const RecipientInputValueSchema = Type.Array(RecipientSchema, {
  uniqueItems: true,
  description: 'Email addresses and role values, in the order they were added.',
});

export const RecipientInputPropsSchema = fieldProps(RecipientInputValueSchema, {
  placeholder: Type.Optional(
    Type.String({
      description: 'Text in the empty field. Default "Add email address", or "Add role or email address" with `roles`.',
    }),
  ),
  options: Type.Optional(
    Type.Array(OptionSchema, {
      description: 'Suggested contacts offered while typing: `value` is the email address, `label` the name.',
    }),
  ),
  roles: Type.Optional(
    Type.Array(OptionSchema, {
      maxItems: 20,
      description:
        'Contact roles the user can add instead of an address, e.g. "Primary billing contact"; the host resolves them when it sends. A role `value` has no "@" or spaces; its chip shows the `label`.',
    }),
  ),
  maxItems: Type.Optional(Type.Integer({ minimum: 1, description: 'Most addresses allowed.' })),
  appearance: Type.Optional(
    Type.Union([Type.Literal('boxed'), Type.Literal('row')], {
      description:
        '`boxed` (default): the label above a bordered field. `row`: the label beside the addresses, with no border, for one line of a larger form such as EmailDraft.',
    }),
  ),
});

export type RecipientInputProps = Static<typeof RecipientInputPropsSchema>;
export type RecipientInputValue = Static<typeof RecipientInputValueSchema>;

export const recipientInputMeta: ComponentMeta = {
  description:
    'Email addresses as removable chips, with a field to type more. Enter, comma or leaving the field turns the text into a chip.',
  whenToUse:
    'The user should confirm or change who receives something: the To or Cc of an email, a share list. With `roles`, a recipient can be a role such as "Primary billing contact".',
  whenNotToUse:
    'Not for ticking people off a known list (RecipientReview, CheckboxList). Not inside an email: EmailDraft has its own To and Cc.',
  answer: 'The email addresses, and role `value`s when `roles` are given, in the order added.',
  llm: true,
};

import { Type, type Static } from '@sinclair/typebox';
import { OptionSchema, fieldProps, type ComponentMeta } from '@/contract';

export const RecipientInputValueSchema = Type.Array(Type.String({ format: 'email' }), {
  uniqueItems: true,
  description: 'Email addresses, in the order they were added.',
});

export const RecipientInputPropsSchema = fieldProps(RecipientInputValueSchema, {
  placeholder: Type.Optional(Type.String({ description: 'Text in the empty field. Default "Add email address".' })),
  options: Type.Optional(
    Type.Array(OptionSchema, {
      description: 'Suggested contacts offered while typing: `value` is the email address, `label` the name.',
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
  whenToUse: 'The user should confirm or change who receives something: the To or Cc of an email, a share list.',
  llm: true,
};

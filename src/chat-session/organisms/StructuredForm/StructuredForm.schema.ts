import { Type, type Static } from '@sinclair/typebox';
import { FormFieldDraftSchema, FormFieldRecipientSchema } from '@/chat-session/protocol/schemas/common';
import { OptionalString, ReactNodeSchema, UnknownFunctionSchema } from '@/chat-session/protocol/typebox-helpers';

export const StructuredFormLlmPropsSchema = Type.Object({
  title: OptionalString,
  draft: FormFieldDraftSchema,
  recipients: Type.Array(FormFieldRecipientSchema),
  sendLabel: OptionalString,
  footerHint: OptionalString,
  canSend: Type.Optional(Type.Boolean()),
});

export const StructuredFormPropsSchema = Type.Intersect([
  StructuredFormLlmPropsSchema,
  Type.Object({
    heading: Type.Optional(Type.Any()),
    coveredItems: Type.Optional(ReactNodeSchema),
    onChange: Type.Unsafe<(patch: Partial<Static<typeof FormFieldDraftSchema>>) => void>({ type: 'function' }),
    onAnswer: Type.Unsafe<() => void>({ type: 'function' }),
  }),
]);

export type StructuredFormLlmProps = Static<typeof StructuredFormLlmPropsSchema>;
export type StructuredFormProps = Static<typeof StructuredFormPropsSchema>;

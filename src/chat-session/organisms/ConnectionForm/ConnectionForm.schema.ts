import { Type, type Static } from '@sinclair/typebox';
import { SavedCredentialSchema } from '@/chat-session/protocol/schemas/common';
import { OptionalBoolean, OptionalString, UnknownFunctionSchema } from '@/chat-session/protocol/typebox-helpers';

export const ConnectionFormLlmPropsSchema = Type.Object({
  period: OptionalString,
  embedded: Type.Optional(Type.Boolean({ default: false })),
  portalSelected: Type.Optional(Type.Boolean({ default: false })),
  disabled: Type.Optional(Type.Boolean({ default: false })),
  savedAccounts: Type.Optional(Type.Array(SavedCredentialSchema)),
  preferredCredentialLabel: OptionalString,
});

export const ConnectionFormPropsSchema = Type.Intersect([
  ConnectionFormLlmPropsSchema,
  Type.Object({
    onAnswer: UnknownFunctionSchema,
    onUpload: UnknownFunctionSchema,
    onSelectPortal: Type.Optional(UnknownFunctionSchema),
    onSaveAccount: Type.Optional(UnknownFunctionSchema),
  }),
]);

export type ConnectionFormLlmProps = Static<typeof ConnectionFormLlmPropsSchema>;
export type ConnectionFormProps = Static<typeof ConnectionFormPropsSchema>;

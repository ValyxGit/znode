import { Type, type Static } from '@sinclair/typebox';
import { ChoiceOptionSpecSchema, ListOtherOptionSchema } from '@/chat-session/protocol/schemas/common';
import { UnknownFunctionSchema } from '@/chat-session/protocol/typebox-helpers';

export const ChoiceListLlmPropsSchema = Type.Object({
  title: Type.String(),
  options: Type.Array(ChoiceOptionSpecSchema),
  other: Type.Optional(ListOtherOptionSchema),
});

export type ChoiceListLlmProps = Static<typeof ChoiceListLlmPropsSchema>;

export const ChoiceListPropsSchema = Type.Intersect([
  ChoiceListLlmPropsSchema,
  Type.Object({
    onAnswer: Type.Unsafe<(value: string) => void>({ type: 'function' }),
  }),
]);

export type ChoiceListProps = Static<typeof ChoiceListPropsSchema>;

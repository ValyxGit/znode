import { Type, type Static } from '@sinclair/typebox';
import { OptionalString, ReactNodeSchema } from '@/chat-session/protocol/typebox-helpers';

export const ChatCardHeaderPropsSchema = Type.Object({
  title: Type.String(),
  icon: Type.Optional(Type.Any()),
  description: Type.Optional(ReactNodeSchema),
  actions: Type.Optional(ReactNodeSchema),
  id: OptionalString,
});

export type ChatCardHeaderProps = Static<typeof ChatCardHeaderPropsSchema>;

export const ChatCardHeaderLlmPropsSchema = ChatCardHeaderPropsSchema;

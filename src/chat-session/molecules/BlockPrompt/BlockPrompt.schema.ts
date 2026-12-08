import { Type, type Static } from '@sinclair/typebox';
import { ReactNodeSchema } from '@/chat-session/protocol/typebox-helpers';

export const BlockPromptPropsSchema = Type.Object({
  title: Type.String(),
  titleId: Type.Optional(Type.String()),
  children: ReactNodeSchema,
  className: Type.Optional(Type.String()),
});

export type BlockPromptProps = Static<typeof BlockPromptPropsSchema>;

export const BlockPromptLlmPropsSchema = Type.Object({
  title: Type.String(),
});

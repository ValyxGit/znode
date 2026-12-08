import { Type, type Static } from '@sinclair/typebox';
import { OptionalString, ReactNodeSchema } from '@/chat-session/protocol/typebox-helpers';

export const QuestionFrameLlmPropsSchema = Type.Object({
  label: Type.Optional(Type.String({ default: 'Guided input' })),
  className: OptionalString,
});

export const QuestionFramePropsSchema = Type.Intersect([
  QuestionFrameLlmPropsSchema,
  Type.Object({
    children: ReactNodeSchema,
  }),
]);

export type QuestionFrameProps = Static<typeof QuestionFramePropsSchema>;
export type QuestionFrameLlmProps = Static<typeof QuestionFrameLlmPropsSchema>;

import { Type, type Static } from '@sinclair/typebox';
import { DomPassthrough } from '@/chat-session/protocol/typebox-helpers';

export const QuestionFramePropsSchema = Type.Intersect([Type.Object({}), DomPassthrough]);
export type QuestionFrameProps = Static<typeof QuestionFramePropsSchema>;
export const QuestionFrameLlmPropsSchema = Type.Object({});

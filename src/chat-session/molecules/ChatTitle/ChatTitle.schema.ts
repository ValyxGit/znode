import { Type, type Static } from '@sinclair/typebox';
import { DomPassthrough } from '@/chat-session/protocol/typebox-helpers';

export const ChatTitlePropsSchema = Type.Intersect([Type.Object({}), DomPassthrough]);
export type ChatTitleProps = Static<typeof ChatTitlePropsSchema>;
export const ChatTitleLlmPropsSchema = Type.Object({});

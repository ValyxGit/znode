import { Type, type Static } from '@sinclair/typebox';
import { DomPassthrough } from '@/chat-session/protocol/typebox-helpers';

export const UserMessagePropsSchema = Type.Intersect([Type.Object({}), DomPassthrough]);
export type UserMessageProps = Static<typeof UserMessagePropsSchema>;
export const UserMessageLlmPropsSchema = Type.Object({});

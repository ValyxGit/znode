import { Type, type Static } from '@sinclair/typebox';
import { DomPassthrough } from '@/chat-session/protocol/typebox-helpers';

export const AssistantTextPropsSchema = Type.Intersect([Type.Object({}), DomPassthrough]);
export type AssistantTextProps = Static<typeof AssistantTextPropsSchema>;
export const AssistantTextLlmPropsSchema = Type.Object({});

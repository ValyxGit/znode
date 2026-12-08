import { Type, type Static } from '@sinclair/typebox';
import { DomPassthrough } from '@/chat-session/protocol/typebox-helpers';

export const EmailDraftCardPropsSchema = Type.Intersect([Type.Object({}), DomPassthrough]);
export type EmailDraftCardProps = Static<typeof EmailDraftCardPropsSchema>;
export const EmailDraftCardLlmPropsSchema = Type.Object({});

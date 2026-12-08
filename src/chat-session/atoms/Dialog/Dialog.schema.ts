import { Type, type Static } from '@sinclair/typebox';
import { DomPassthrough } from '@/chat-session/protocol/typebox-helpers';

export const DialogPropsSchema = Type.Intersect([Type.Object({}), DomPassthrough]);
export type DialogProps = Static<typeof DialogPropsSchema>;
export const DialogLlmPropsSchema = Type.Object({});

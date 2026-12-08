import { Type, type Static } from '@sinclair/typebox';
import { DomPassthrough } from '@/chat-session/protocol/typebox-helpers';

export const InputPropsSchema = Type.Intersect([Type.Object({}), DomPassthrough]);
export type InputProps = Static<typeof InputPropsSchema>;
export const InputLlmPropsSchema = Type.Object({});

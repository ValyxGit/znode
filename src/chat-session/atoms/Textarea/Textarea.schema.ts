import { Type, type Static } from '@sinclair/typebox';
import { DomPassthrough } from '@/chat-session/protocol/typebox-helpers';

export const TextareaPropsSchema = Type.Intersect([Type.Object({}), DomPassthrough]);
export type TextareaProps = Static<typeof TextareaPropsSchema>;
export const TextareaLlmPropsSchema = Type.Object({});

import { Type, type Static } from '@sinclair/typebox';
import { DomPassthrough } from '@/chat-session/protocol/typebox-helpers';

export const SeparatorPropsSchema = Type.Intersect([Type.Object({}), DomPassthrough]);
export type SeparatorProps = Static<typeof SeparatorPropsSchema>;
export const SeparatorLlmPropsSchema = Type.Object({});

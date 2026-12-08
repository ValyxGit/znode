import { Type, type Static } from '@sinclair/typebox';
import { DomPassthrough } from '@/chat-session/protocol/typebox-helpers';

export const ScrollAreaPropsSchema = Type.Intersect([Type.Object({}), DomPassthrough]);
export type ScrollAreaProps = Static<typeof ScrollAreaPropsSchema>;
export const ScrollAreaLlmPropsSchema = Type.Object({});

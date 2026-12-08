import { Type, type Static } from '@sinclair/typebox';
import { DomPassthrough } from '@/chat-session/protocol/typebox-helpers';

export const ShimmerTextPropsSchema = Type.Intersect([Type.Object({}), DomPassthrough]);
export type ShimmerTextProps = Static<typeof ShimmerTextPropsSchema>;
export const ShimmerTextLlmPropsSchema = Type.Object({});

import { Type, type Static } from '@sinclair/typebox';
import { DomPassthrough } from '@/chat-session/protocol/typebox-helpers';

export const CardIconPropsSchema = Type.Intersect([Type.Object({}), DomPassthrough]);
export type CardIconProps = Static<typeof CardIconPropsSchema>;
export const CardIconLlmPropsSchema = Type.Object({});

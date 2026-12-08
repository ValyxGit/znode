import { Type, type Static } from '@sinclair/typebox';
import { DomPassthrough } from '@/chat-session/protocol/typebox-helpers';

export const CardPropsSchema = Type.Intersect([Type.Object({}), DomPassthrough]);
export type CardProps = Static<typeof CardPropsSchema>;
export const CardLlmPropsSchema = Type.Object({});

import { Type, type Static } from '@sinclair/typebox';
import { DomPassthrough } from '@/chat-session/protocol/typebox-helpers';

export const ButtonPropsSchema = Type.Intersect([Type.Object({}), DomPassthrough]);
export type ButtonProps = Static<typeof ButtonPropsSchema>;
export const ButtonLlmPropsSchema = Type.Object({});

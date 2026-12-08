import { Type, type Static } from '@sinclair/typebox';
import { DomPassthrough } from '@/chat-session/protocol/typebox-helpers';

export const RadioGroupPropsSchema = Type.Intersect([Type.Object({}), DomPassthrough]);
export type RadioGroupProps = Static<typeof RadioGroupPropsSchema>;
export const RadioGroupLlmPropsSchema = Type.Object({});

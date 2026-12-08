import { Type, type Static } from '@sinclair/typebox';
import { DomPassthrough } from '@/chat-session/protocol/typebox-helpers';

export const ButtonGroupPropsSchema = Type.Intersect([Type.Object({}), DomPassthrough]);
export type ButtonGroupProps = Static<typeof ButtonGroupPropsSchema>;
export const ButtonGroupLlmPropsSchema = Type.Object({});

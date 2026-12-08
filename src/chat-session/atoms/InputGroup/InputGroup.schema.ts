import { Type, type Static } from '@sinclair/typebox';
import { DomPassthrough } from '@/chat-session/protocol/typebox-helpers';

export const InputGroupPropsSchema = Type.Intersect([Type.Object({}), DomPassthrough]);
export type InputGroupProps = Static<typeof InputGroupPropsSchema>;
export const InputGroupLlmPropsSchema = Type.Object({});

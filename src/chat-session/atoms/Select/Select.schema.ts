import { Type, type Static } from '@sinclair/typebox';
import { DomPassthrough } from '@/chat-session/protocol/typebox-helpers';

export const SelectPropsSchema = Type.Intersect([Type.Object({}), DomPassthrough]);
export type SelectProps = Static<typeof SelectPropsSchema>;
export const SelectLlmPropsSchema = Type.Object({});

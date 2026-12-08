import { Type, type Static } from '@sinclair/typebox';
import { DomPassthrough } from '@/chat-session/protocol/typebox-helpers';

export const ComboboxPropsSchema = Type.Intersect([Type.Object({}), DomPassthrough]);
export type ComboboxProps = Static<typeof ComboboxPropsSchema>;
export const ComboboxLlmPropsSchema = Type.Object({});

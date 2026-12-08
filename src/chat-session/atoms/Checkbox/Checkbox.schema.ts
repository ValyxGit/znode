import { Type, type Static } from '@sinclair/typebox';
import { DomPassthrough } from '@/chat-session/protocol/typebox-helpers';

export const CheckboxPropsSchema = Type.Intersect([Type.Object({}), DomPassthrough]);
export type CheckboxProps = Static<typeof CheckboxPropsSchema>;
export const CheckboxLlmPropsSchema = Type.Object({});

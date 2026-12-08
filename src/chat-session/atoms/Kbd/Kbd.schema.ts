import { Type, type Static } from '@sinclair/typebox';
import { DomPassthrough } from '@/chat-session/protocol/typebox-helpers';

export const KbdPropsSchema = Type.Intersect([Type.Object({}), DomPassthrough]);
export type KbdProps = Static<typeof KbdPropsSchema>;
export const KbdLlmPropsSchema = Type.Object({});

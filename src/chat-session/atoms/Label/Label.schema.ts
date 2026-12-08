import { Type, type Static } from '@sinclair/typebox';
import { DomPassthrough } from '@/chat-session/protocol/typebox-helpers';

export const LabelPropsSchema = Type.Intersect([Type.Object({}), DomPassthrough]);
export type LabelProps = Static<typeof LabelPropsSchema>;
export const LabelLlmPropsSchema = Type.Object({});

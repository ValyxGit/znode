import { Type, type Static } from '@sinclair/typebox';
import { DomPassthrough } from '@/chat-session/protocol/typebox-helpers';

export const DateFieldPropsSchema = Type.Intersect([Type.Object({}), DomPassthrough]);
export type DateFieldProps = Static<typeof DateFieldPropsSchema>;
export const DateFieldLlmPropsSchema = Type.Object({});

import { Type, type Static } from '@sinclair/typebox';
import { DomPassthrough } from '@/chat-session/protocol/typebox-helpers';

export const ChoiceOptionsListPropsSchema = Type.Intersect([Type.Object({}), DomPassthrough]);
export type ChoiceOptionsListProps = Static<typeof ChoiceOptionsListPropsSchema>;
export const ChoiceOptionsListLlmPropsSchema = Type.Object({});

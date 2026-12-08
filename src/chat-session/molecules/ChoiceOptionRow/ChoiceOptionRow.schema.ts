import { Type, type Static } from '@sinclair/typebox';
import { DomPassthrough } from '@/chat-session/protocol/typebox-helpers';

export const ChoiceOptionRowPropsSchema = Type.Intersect([Type.Object({}), DomPassthrough]);
export type ChoiceOptionRowProps = Static<typeof ChoiceOptionRowPropsSchema>;
export const ChoiceOptionRowLlmPropsSchema = Type.Object({});

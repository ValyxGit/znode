import { Type, type Static } from '@sinclair/typebox';
import { DomPassthrough } from '@/chat-session/protocol/typebox-helpers';

export const ChoiceOptionTextRowPropsSchema = Type.Intersect([Type.Object({}), DomPassthrough]);
export type ChoiceOptionTextRowProps = Static<typeof ChoiceOptionTextRowPropsSchema>;
export const ChoiceOptionTextRowLlmPropsSchema = Type.Object({});

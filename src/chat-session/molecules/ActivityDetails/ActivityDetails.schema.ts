import { Type, type Static } from '@sinclair/typebox';
import { DomPassthrough } from '@/chat-session/protocol/typebox-helpers';

export const ActivityDetailsPropsSchema = Type.Intersect([Type.Object({}), DomPassthrough]);
export type ActivityDetailsProps = Static<typeof ActivityDetailsPropsSchema>;
export const ActivityDetailsLlmPropsSchema = Type.Object({});

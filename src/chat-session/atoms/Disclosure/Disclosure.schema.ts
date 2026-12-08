import { Type, type Static } from '@sinclair/typebox';
import { DomPassthrough } from '@/chat-session/protocol/typebox-helpers';

export const DisclosurePropsSchema = Type.Intersect([Type.Object({}), DomPassthrough]);
export type DisclosureProps = Static<typeof DisclosurePropsSchema>;
export const DisclosureLlmPropsSchema = Type.Object({});

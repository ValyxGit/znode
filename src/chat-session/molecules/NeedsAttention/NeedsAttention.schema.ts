import { Type, type Static } from '@sinclair/typebox';
import { DomPassthrough } from '@/chat-session/protocol/typebox-helpers';

export const NeedsAttentionPropsSchema = Type.Intersect([Type.Object({}), DomPassthrough]);
export type NeedsAttentionProps = Static<typeof NeedsAttentionPropsSchema>;
export const NeedsAttentionLlmPropsSchema = Type.Object({});

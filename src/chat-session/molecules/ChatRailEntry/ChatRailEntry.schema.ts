import { Type, type Static } from '@sinclair/typebox';
import { DomPassthrough } from '@/chat-session/protocol/typebox-helpers';

export const ChatRailEntryPropsSchema = Type.Intersect([Type.Object({}), DomPassthrough]);
export type ChatRailEntryProps = Static<typeof ChatRailEntryPropsSchema>;
export const ChatRailEntryLlmPropsSchema = Type.Object({});

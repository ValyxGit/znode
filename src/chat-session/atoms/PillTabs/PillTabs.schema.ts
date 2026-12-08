import { Type, type Static } from '@sinclair/typebox';
import { DomPassthrough } from '@/chat-session/protocol/typebox-helpers';

export const PillTabsPropsSchema = Type.Intersect([Type.Object({}), DomPassthrough]);
export type PillTabsProps = Static<typeof PillTabsPropsSchema>;
export const PillTabsLlmPropsSchema = Type.Object({});

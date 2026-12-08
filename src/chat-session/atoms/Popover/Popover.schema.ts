import { Type, type Static } from '@sinclair/typebox';
import { DomPassthrough } from '@/chat-session/protocol/typebox-helpers';

export const PopoverPropsSchema = Type.Intersect([Type.Object({}), DomPassthrough]);
export type PopoverProps = Static<typeof PopoverPropsSchema>;
export const PopoverLlmPropsSchema = Type.Object({});

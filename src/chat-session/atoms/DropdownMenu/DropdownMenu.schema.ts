import { Type, type Static } from '@sinclair/typebox';
import { DomPassthrough } from '@/chat-session/protocol/typebox-helpers';

export const DropdownMenuPropsSchema = Type.Intersect([Type.Object({}), DomPassthrough]);
export type DropdownMenuProps = Static<typeof DropdownMenuPropsSchema>;
export const DropdownMenuLlmPropsSchema = Type.Object({});

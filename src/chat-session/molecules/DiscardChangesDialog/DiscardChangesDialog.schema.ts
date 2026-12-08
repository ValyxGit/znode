import { Type, type Static } from '@sinclair/typebox';
import { DomPassthrough } from '@/chat-session/protocol/typebox-helpers';

export const DiscardChangesDialogPropsSchema = Type.Intersect([Type.Object({}), DomPassthrough]);
export type DiscardChangesDialogProps = Static<typeof DiscardChangesDialogPropsSchema>;
export const DiscardChangesDialogLlmPropsSchema = Type.Object({});

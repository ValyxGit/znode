import { Type, type Static } from '@sinclair/typebox';
import { DomPassthrough } from '@/chat-session/protocol/typebox-helpers';

export const AlertDialogPropsSchema = Type.Intersect([Type.Object({}), DomPassthrough]);
export type AlertDialogProps = Static<typeof AlertDialogPropsSchema>;
export const AlertDialogLlmPropsSchema = Type.Object({});

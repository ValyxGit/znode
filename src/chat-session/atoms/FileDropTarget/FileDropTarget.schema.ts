import { Type, type Static } from '@sinclair/typebox';
import { DomPassthrough } from '@/chat-session/protocol/typebox-helpers';

export const FileDropTargetPropsSchema = Type.Intersect([Type.Object({}), DomPassthrough]);
export type FileDropTargetProps = Static<typeof FileDropTargetPropsSchema>;
export const FileDropTargetLlmPropsSchema = Type.Object({});

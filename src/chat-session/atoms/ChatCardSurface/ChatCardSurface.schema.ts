import { Type, type Static } from '@sinclair/typebox';
import { DomPassthrough } from '@/chat-session/protocol/typebox-helpers';

export const ChatCardSurfacePropsSchema = Type.Intersect([Type.Object({}), DomPassthrough]);
export type ChatCardSurfaceProps = Static<typeof ChatCardSurfacePropsSchema>;
export const ChatCardSurfaceLlmPropsSchema = Type.Object({});

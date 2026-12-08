import { Type, type Static } from '@sinclair/typebox';
import { DomPassthrough } from '@/chat-session/protocol/typebox-helpers';

export const TooltipPropsSchema = Type.Intersect([Type.Object({}), DomPassthrough]);
export type TooltipProps = Static<typeof TooltipPropsSchema>;
export const TooltipLlmPropsSchema = Type.Object({});

import { Type, type Static } from '@sinclair/typebox';
import { DomPassthrough } from '@/chat-session/protocol/typebox-helpers';

export const SkeletonPropsSchema = Type.Intersect([Type.Object({}), DomPassthrough]);
export type SkeletonProps = Static<typeof SkeletonPropsSchema>;
export const SkeletonLlmPropsSchema = Type.Object({});

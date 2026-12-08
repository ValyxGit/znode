import { Type, type Static } from '@sinclair/typebox';
import {
  ItemGroupSchema,
  SelectableItemSchema,
  TabSpecSchema,
} from '@/chat-session/protocol/schemas/common';
import { OptionalString, UnknownFunctionSchema } from '@/chat-session/protocol/typebox-helpers';

export const TabbedMultiSelectLlmPropsSchema = Type.Object({
  title: OptionalString,
  tabs: Type.Array(TabSpecSchema, { minItems: 1 }),
  items: Type.Array(SelectableItemSchema),
  groups: Type.Optional(Type.Array(ItemGroupSchema)),
  submitVariant: Type.Union([Type.Literal('inline'), Type.Literal('masterCard')], {
    default: 'masterCard',
  }),
  searchPlaceholder: OptionalString,
  allOptionLabel: Type.Optional(Type.String()),
  otherOptionLabel: Type.Optional(Type.String()),
});

export type TabbedMultiSelectLlmProps = Static<typeof TabbedMultiSelectLlmPropsSchema>;

const DirtyPayloadSchema = Type.Object({
  activeTabId: Type.String(),
  all: Type.Boolean(),
  selectedIds: Type.Array(Type.String()),
  other: Type.String(),
});

export const TabbedMultiSelectPropsSchema = Type.Intersect([
  TabbedMultiSelectLlmPropsSchema,
  Type.Object({
    onAnswer: Type.Unsafe<(selectedIds: string[], groupLabel?: string) => void>({ type: 'function' }),
    onOther: Type.Unsafe<(text: string) => void>({ type: 'function' }),
    onDirtyChange: Type.Optional(
      Type.Unsafe<(payload: TabbedMultiSelectDirtyPayload) => void>({ type: 'function' }),
    ),
    registerCommit: Type.Optional(
      Type.Unsafe<(commit: () => void) => (() => void) | void>({ type: 'function' }),
    ),
    blockId: Type.Optional(Type.String()),
  }),
]);

export type TabbedMultiSelectProps = Static<typeof TabbedMultiSelectPropsSchema>;
export type TabbedMultiSelectDirtyPayload = Static<typeof DirtyPayloadSchema>;
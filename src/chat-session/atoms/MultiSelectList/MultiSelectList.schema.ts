import { Type, type Static } from '@sinclair/typebox';
import { UnknownFunctionSchema } from '@/chat-session/protocol/typebox-helpers';

const MultiSelectOptionSchema = Type.Object({
  id: Type.String(),
  label: Type.String(),
  disabled: Type.Optional(Type.Boolean()),
});

export const MultiSelectListLlmPropsSchema = Type.Object({
  options: Type.Array(MultiSelectOptionSchema),
  selectedIds: Type.Array(Type.String()),
  'aria-label': Type.Optional(Type.String()),
});

export const MultiSelectListPropsSchema = Type.Intersect([
  MultiSelectListLlmPropsSchema,
  Type.Object({
    onSelectedChange: UnknownFunctionSchema,
    className: Type.Optional(Type.String()),
    optionClassName: Type.Optional(Type.String()),
  }),
]);

export type MultiSelectListProps = Static<typeof MultiSelectListPropsSchema>;
export type MultiSelectListLlmProps = Static<typeof MultiSelectListLlmPropsSchema>;

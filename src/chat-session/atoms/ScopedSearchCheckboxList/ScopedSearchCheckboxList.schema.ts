import { Type, type Static } from '@sinclair/typebox';
import { UnknownFunctionSchema } from '@/chat-session/protocol/typebox-helpers';

const MultiSelectOptionSchema = Type.Object({
  id: Type.String(),
  label: Type.String(),
  disabled: Type.Optional(Type.Boolean()),
});

export const ScopedSearchCheckboxListLlmPropsSchema = Type.Object({
  searchValue: Type.String(),
  searchPlaceholder: Type.Optional(Type.String()),
  searchLabel: Type.Optional(Type.String()),
  options: Type.Array(MultiSelectOptionSchema),
  selectedIds: Type.Array(Type.String()),
  emptyMessage: Type.Optional(Type.String()),
});

export const ScopedSearchCheckboxListPropsSchema = Type.Intersect([
  ScopedSearchCheckboxListLlmPropsSchema,
  Type.Object({
    onSearchChange: UnknownFunctionSchema,
    onSelectedChange: UnknownFunctionSchema,
    className: Type.Optional(Type.String()),
    allRow: Type.Optional(Type.Any()),
  }),
]);

export type ScopedSearchCheckboxListProps = Static<typeof ScopedSearchCheckboxListPropsSchema>;
export type ScopedSearchCheckboxListLlmProps = Static<typeof ScopedSearchCheckboxListLlmPropsSchema>;

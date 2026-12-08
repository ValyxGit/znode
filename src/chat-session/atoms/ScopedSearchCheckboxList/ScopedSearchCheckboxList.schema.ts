import { Type, type Static } from '@sinclair/typebox';
import { MultiSelectOptionSchema } from '@/chat-session/atoms/MultiSelectList/MultiSelectList.schema';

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
    onSearchChange: Type.Unsafe<(value: string) => void>({ type: 'function' }),
    onSelectedChange: Type.Unsafe<(ids: string[]) => void>({ type: 'function' }),
    className: Type.Optional(Type.String()),
    allRow: Type.Optional(Type.Any()),
  }),
]);

export type ScopedSearchCheckboxListProps = Static<typeof ScopedSearchCheckboxListPropsSchema>;
export type ScopedSearchCheckboxListLlmProps = Static<typeof ScopedSearchCheckboxListLlmPropsSchema>;

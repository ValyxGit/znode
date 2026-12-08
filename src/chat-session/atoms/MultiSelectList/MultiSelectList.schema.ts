import { Type, type Static } from '@sinclair/typebox';
import { ReactNodeSchema } from '@/chat-session/protocol/typebox-helpers';

export const MultiSelectOptionSchema = Type.Object({
  id: Type.String(),
  label: ReactNodeSchema,
  disabled: Type.Optional(Type.Boolean()),
});

export type MultiSelectOption = Static<typeof MultiSelectOptionSchema>;

export const MultiSelectListLlmPropsSchema = Type.Object({
  options: Type.Array(MultiSelectOptionSchema),
  selectedIds: Type.Array(Type.String()),
  'aria-label': Type.Optional(Type.String()),
});

export const MultiSelectListPropsSchema = Type.Intersect([
  MultiSelectListLlmPropsSchema,
  Type.Object({
    onSelectedChange: Type.Unsafe<(ids: string[]) => void>({ type: 'function' }),
    className: Type.Optional(Type.String()),
    optionClassName: Type.Optional(Type.String()),
  }),
]);

export type MultiSelectListProps = Static<typeof MultiSelectListPropsSchema>;
export type MultiSelectListLlmProps = Static<typeof MultiSelectListLlmPropsSchema>;
